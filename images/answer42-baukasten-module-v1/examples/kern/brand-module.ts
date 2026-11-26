import { randomUUID } from 'node:crypto';
import { defineModule, registerModule } from '@betriebsruhe/module-contract';
import { ledgerService } from '@betriebsruhe/ledger';
import { calculateContrastRatio } from './contrast.js';
import { extractZipEntries, validateBrandKitFiles, validateSvgSecurity } from './zip-utils.js';
import { BrandImportInput, BrandGetInput, TenantBrandEntity } from './types.js';

export const DEFAULT_ANSWER42_BRAND = {
  brand_name: 'Answer 42 Standard',
  tokens: {
    color: {
      primary: { value: '#0064C9', type: 'color' },
      canvas: { value: '#F8F7F4', type: 'color' },
      ink: { value: '#041222', type: 'color' },
      surface: { value: '#FFFFFF', type: 'color' },
      border: { value: '#E2E8F0', type: 'color' },
    },
    radii: {
      card: { value: '3px', type: 'dimension' },
      button: { value: '9999px', type: 'dimension' },
    },
  },
  theme_css: `
:root {
  --brand-primary: #0064C9;
  --brand-canvas: #F8F7F4;
  --brand-ink: #041222;
  --brand-surface: #FFFFFF;
  --brand-border: #E2E8F0;
  --brand-radius-card: 3px;
  --brand-radius-pill: 9999px;
}
  `.trim(),
  logo_vault_id: null,
  logo_monochrome_vault_id: null,
  logo_symbol_vault_id: null,
  contrast_warnings: [],
};

export const brandModule = defineModule({
  id: 'brand',
  name: 'Markenwerkstatt & Brand Identity',
  version: '1.0.0',
  dataClass: 'internal',
  description:
    'Import und Verwaltung mandantenspezifischer Markenpakete (DTCG Tokens, CSS, Logos, WCAG AA Kontrast-Audit)',
  operations: [
    // -------------------------------------------------------------------------
    // 1. CHANGE: brand.import (approval: always, Rolle: admin)
    // -------------------------------------------------------------------------
    {
      id: 'brand.import',
      name: 'Markenpaket importieren',
      description:
        'Validiert und importiert ein Brand-Kit ZIP aus der Markenwerkstatt, prüft SVG-Sicherheit & WCAG AA Kontrast, archiviert Logos im Vault',
      kind: 'change',
      dataClass: 'internal',
      approval: 'always',
      fourEyes: false,
      requiredRoles: ['admin'],
      schema: {
        type: 'object',
        properties: {
          brandName: { type: 'string' },
          zipBase64: { type: 'string' },
        },
        required: ['brandName', 'zipBase64'],
      },
      plan: async (input: BrandImportInput) => {
        return {
          title: `Markenpaket "${input.brandName}" importieren und auf Mandant anwenden`,
          category: 'BRAND',
          confidence: 1.0,
          changes: [
            {
              type: 'vault_store',
              description: 'Vektorlogos sicher im Vault archivieren',
            },
            {
              type: 'upsert',
              table: 'tenant_brand',
              description: 'DTCG Design-Tokens und Theme-CSS für Mandant speichern',
            },
          ],
        };
      },
      handler: async (input: BrandImportInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        // 1. ZIP Puffer & Größenbeschränkung (max 15 MB)
        const zipBuffer = Buffer.from(input.zipBase64, 'base64');
        if (zipBuffer.length > 15 * 1024 * 1024) {
          throw new Error('ZIP_SIZE_EXCEEDED: Markenpaket überschreitet das Limit von 15 MB.');
        }

        // 2. ZIP-Einträge entpacken
        const entries = extractZipEntries(zipBuffer);
        if (entries.length === 0) {
          throw new Error('ZIP_EMPTY: Das hochgeladene Archiv enthält keine lesbaren Dateien.');
        }

        // 3. Positivlisten-Prüfung der Dateien (keine fremden Skripte/Binaries)
        validateBrandKitFiles(entries);

        // 4. SVG-Sicherheitsüberprüfung für alle Vektorlogos
        for (const entry of entries) {
          if (entry.filename.toLowerCase().endsWith('.svg')) {
            const svgContent = entry.data.toString('utf-8');
            validateSvgSecurity(svgContent, entry.filename);
          }
        }

        // 5. Tokens & CSS extrahieren
        let tokens: Record<string, any> = {};
        const tokensEntry = entries.find((e) => e.filename.toLowerCase().includes('tokens/tokens.json'));
        if (tokensEntry) {
          try {
            tokens = JSON.parse(tokensEntry.data.toString('utf-8'));
          } catch (err: any) {
            throw new Error(`Ungültiges JSON in 'tokens/tokens.json': ${err.message}`);
          }
        }

        let themeCss = '';
        const themeCssEntry = entries.find((e) => e.filename.toLowerCase().includes('tokens/theme.css'));
        if (themeCssEntry) {
          themeCss = themeCssEntry.data.toString('utf-8');
        }

        // 6. WCAG AA Kontrast-Audit (4,5:1 Minimum)
        const contrastWarnings: string[] = [];
        let textColor = '#041222';
        let bgColor = '#FFFFFF';

        // Farben aus Tokens oder CSS ableiten
        if (tokens.color) {
          if (tokens.color.ink?.value) textColor = tokens.color.ink.value;
          else if (tokens.color.text?.value) textColor = tokens.color.text.value;

          if (tokens.color.canvas?.value) bgColor = tokens.color.canvas.value;
          else if (tokens.color.background?.value) bgColor = tokens.color.background.value;
          else if (tokens.color.surface?.value) bgColor = tokens.color.surface.value;
        } else if (themeCss) {
          const inkMatch = themeCss.match(/--brand-ink:\s*(#[0-9a-fA-F]{3,8})/);
          if (inkMatch && inkMatch[1]) textColor = inkMatch[1];
          const canvasMatch = themeCss.match(/--brand-canvas:\s*(#[0-9a-fA-F]{3,8})/);
          if (canvasMatch && canvasMatch[1]) bgColor = canvasMatch[1];
        }

        const contrastCheck = calculateContrastRatio(textColor, bgColor);
        if (!contrastCheck.isCompliantAa) {
          contrastWarnings.push(contrastCheck.warning!);
          // Fallback zur Sicherheit
          textColor = '#041222';
        }

        // 7. Logos im Vault ablegen via ctx.modules.call
        let logoVaultId: string | null = null;
        let logoMonoVaultId: string | null = null;
        let logoSymbolVaultId: string | null = null;

        const logoEntry = entries.find((e) => e.filename.toLowerCase() === 'logos/logo.svg');
        if (logoEntry && ctx.modules) {
          try {
            const vRes = await ctx.modules.call<any, any>('vault', 'document.upload', {
              filename: `${input.brandName.toLowerCase().replace(/\s+/g, '_')}_logo.svg`,
              mimeType: 'image/svg+xml',
              contentBase64: logoEntry.data.toString('base64'),
            });
            if (vRes.status === 'ok' || vRes.status === 'done') {
              logoVaultId = vRes.data?.id || null;
            }
          } catch (err: any) {
            console.warn(`[brand.import] Logo-Upload in Vault fehlgeschlagen: ${err.message}`);
          }
        }

        const logoMonoEntry = entries.find((e) => e.filename.toLowerCase() === 'logos/logo-monochrome.svg');
        if (logoMonoEntry && ctx.modules) {
          try {
            const vRes = await ctx.modules.call<any, any>('vault', 'document.upload', {
              filename: `${input.brandName.toLowerCase().replace(/\s+/g, '_')}_logo_monochrome.svg`,
              mimeType: 'image/svg+xml',
              contentBase64: logoMonoEntry.data.toString('base64'),
            });
            if (vRes.status === 'ok' || vRes.status === 'done') {
              logoMonoVaultId = vRes.data?.id || null;
            }
          } catch (err: any) {
            console.warn(`[brand.import] Monochrome-Logo-Upload in Vault fehlgeschlagen: ${err.message}`);
          }
        }

        const logoSymbolEntry = entries.find((e) => e.filename.toLowerCase() === 'logos/logo-symbol.svg');
        if (logoSymbolEntry && ctx.modules) {
          try {
            const vRes = await ctx.modules.call<any, any>('vault', 'document.upload', {
              filename: `${input.brandName.toLowerCase().replace(/\s+/g, '_')}_logo_symbol.svg`,
              mimeType: 'image/svg+xml',
              contentBase64: logoSymbolEntry.data.toString('base64'),
            });
            if (vRes.status === 'ok' || vRes.status === 'done') {
              logoSymbolVaultId = vRes.data?.id || null;
            }
          } catch (err: any) {
            console.warn(`[brand.import] Symbol-Logo-Upload in Vault fehlgeschlagen: ${err.message}`);
          }
        }

        // 8. In tenant_brand persistieren (Upsert)
        const brandId = randomUUID();
        const res = await client.query<TenantBrandEntity>(
          `INSERT INTO tenant_brand (
             id, tenant_id, brand_name, tokens, theme_css, logo_vault_id,
             logo_monochrome_vault_id, logo_symbol_vault_id, contrast_warnings,
             imported_by, created_at, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
           ON CONFLICT (tenant_id) DO UPDATE SET
             brand_name = EXCLUDED.brand_name,
             tokens = EXCLUDED.tokens,
             theme_css = EXCLUDED.theme_css,
             logo_vault_id = EXCLUDED.logo_vault_id,
             logo_monochrome_vault_id = EXCLUDED.logo_monochrome_vault_id,
             logo_symbol_vault_id = EXCLUDED.logo_symbol_vault_id,
             contrast_warnings = EXCLUDED.contrast_warnings,
             imported_by = EXCLUDED.imported_by,
             updated_at = NOW()
           RETURNING *`,
          [
            brandId,
            ctx.tenantId,
            input.brandName,
            JSON.stringify(tokens),
            themeCss,
            logoVaultId,
            logoMonoVaultId,
            logoSymbolVaultId,
            JSON.stringify(contrastWarnings),
            ctx.userId,
          ]
        );

        const savedBrand = res.rows[0]!;

        // 9. Ledger-Ereignis
        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'TENANT_BRAND_IMPORTED',
          actor: ctx.userId,
          payload: {
            brandId: savedBrand.id,
            brandName: input.brandName,
            hasLogo: Boolean(logoVaultId),
            contrastWarningsCount: contrastWarnings.length,
          },
        });

        return {
          data: savedBrand,
          changes: [
            {
              type: 'upsert',
              table: 'tenant_brand',
              key: ctx.tenantId,
              data: { brandName: input.brandName, logoVaultId },
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 2. READ: brand.get
    // -------------------------------------------------------------------------
    {
      id: 'brand.get',
      name: 'Mandanten-Markenprofil abrufen',
      description: 'Gibt die aktiven Design-Tokens, CSS-Variablen und Logo-Vault-IDs des Mandanten zurück',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          tenantId: { type: 'string' },
        },
      },
      handler: async (input: BrandGetInput = {}, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const targetTenant = input.tenantId || ctx.tenantId;

        const res = await client.query<TenantBrandEntity>(
          `SELECT * FROM tenant_brand WHERE tenant_id = $1`,
          [targetTenant]
        );

        if (res.rows.length === 0) {
          // Standard Answer 42 Design
          return {
            data: {
              ...DEFAULT_ANSWER42_BRAND,
              tenant_id: targetTenant,
              is_default: true,
            },
          };
        }

        const brand = res.rows[0]!;
        return {
          data: {
            ...brand,
            is_default: false,
          },
        };
      },
    },
    // -------------------------------------------------------------------------
    // 3. READ: logo.get — liefert das (beim Import geprüfte) Logo aus dem Vault
    // -------------------------------------------------------------------------
    {
      id: 'logo.get',
      name: 'Mandanten-Logo abrufen',
      description: 'Liefert eines der importierten Logos (primary, monochrome, symbol) aus dem Vault',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          variant: { type: 'string' },
        },
      },
      handler: async (input: { variant?: string } = {}, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');
        if (!ctx.modules) throw new Error('Modul-Vertrag fehlt: Vault-Modul nicht erreichbar.');

        const column =
          input.variant === 'monochrome'
            ? 'logo_monochrome_vault_id'
            : input.variant === 'symbol'
              ? 'logo_symbol_vault_id'
              : 'logo_vault_id';

        const res = await client.query<TenantBrandEntity>(
          `SELECT * FROM tenant_brand WHERE tenant_id = $1`,
          [ctx.tenantId]
        );
        const vaultId = res.rows[0]?.[column as keyof TenantBrandEntity] as string | null | undefined;
        if (!vaultId) {
          throw new Error('Kein Logo hinterlegt.');
        }

        const doc = await ctx.modules.call<any, any>('vault', 'document.get', { id: vaultId });
        if (doc.status !== 'ok' && doc.status !== 'done') {
          throw new Error(`Logo konnte nicht geladen werden: ${(doc.audit as any)?.error || doc.status}`);
        }
        return {
          data: {
            filename: doc.data.filename,
            mimeType: doc.data.mimeType,
            contentBase64: doc.data.contentBase64,
          },
        };
      },
    },
  ],
});

registerModule(brandModule);
