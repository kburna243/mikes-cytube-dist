import { randomUUID } from 'node:crypto';
import { defineModule, registerModule } from '@betriebsruhe/module-contract';
import { ledgerService } from '@betriebsruhe/ledger';
import {
  CrmOrganizationEntity,
  CrmContactEntity,
  CrmActivityEntity,
  ContactsSearchInput,
  ContactGetInput,
  OrganizationsListInput,
  OrganizationGetInput,
  OrganizationCreateInput,
  OrganizationUpdateInput,
  ContactCreateInput,
  ContactUpdateInput,
  ActivityAddInput,
  ContactDeleteInput,
  ContactExportInput,
} from './types.js';

/** Rufnummer vergleichbar machen: nur Ziffern und '+', '+' wird zu '00', '0049' wird zu '0' (Inland). */
export function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9+]/g, '').replace(/^\+/, '00').replace(/^0049/, '0');
}

export const crmModule = defineModule({
  id: 'crm',
  name: 'CRM & Kontakte',
  version: '1.0.0',
  dataClass: 'internal',
  description:
    'Zentrale SSoT für Kontakte, Organisationen, Aktivitäten und DSGVO-Compliance über alle Module',
  operations: [
    // -------------------------------------------------------------------------
    // 1. READ: contacts.search
    // -------------------------------------------------------------------------
    {
      id: 'contacts.search',
      name: 'Kontakte durchsuchen',
      description: 'Sucht Kontakte nach Namen, E-Mail, Rolle oder Organisation unter RLS-Isolation',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          phone: { type: 'string' },
          organizationId: { type: 'string' },
          limit: { type: 'number' },
        },
      },
      handler: async (input: ContactsSearchInput = {}, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        let sql = `
          SELECT c.*, o.name AS organization_name, o.type AS organization_type
          FROM crm_contacts c
          LEFT JOIN crm_organizations o ON c.organization_id = o.id
          WHERE c.tenant_id = $1 AND c.is_anonymized = false
        `;
        const params: any[] = [ctx.tenantId];
        let pIndex = 2;

        if (input.organizationId) {
          sql += ` AND c.organization_id = $${pIndex++}`;
          params.push(input.organizationId);
        }

        if (input.query && input.query.trim().length > 0) {
          const q = `%${input.query.trim().toLowerCase()}%`;
          sql += ` AND (LOWER(c.first_name) LIKE $${pIndex} OR LOWER(c.last_name) LIKE $${pIndex} OR LOWER(c.email) LIKE $${pIndex} OR LOWER(COALESCE(c.role, '')) LIKE $${pIndex})`;
          params.push(q);
          pIndex++;
        }

        if (input.phone && normalizePhone(input.phone).length >= 5) {
          // Gleiche Normalisierung wie normalizePhone() auf der Spalte
          sql += ` AND regexp_replace(regexp_replace(regexp_replace(COALESCE(c.phone, ''), '[^0-9+]', '', 'g'), '^[+]', '00'), '^0049', '0') = $${pIndex}`;
          params.push(normalizePhone(input.phone));
          pIndex++;
        }

        sql += ` ORDER BY c.last_name ASC, c.first_name ASC LIMIT $${pIndex}`;
        params.push(input.limit || 50);

        const res = await client.query(sql, params);
        return {
          data: res.rows,
        };
      },
    },

    // -------------------------------------------------------------------------
    // 2. READ: contact.get
    // -------------------------------------------------------------------------
    {
      id: 'contact.get',
      name: 'Kontakt abrufen',
      description: 'Ruft Kontaktdetails inklusive Organisation und Aktivitäten ab',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
      handler: async (input: ContactGetInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const contactRes = await client.query<CrmContactEntity>(
          `SELECT * FROM crm_contacts WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );

        if (contactRes.rows.length === 0) {
          throw new Error(`Kontakt '${input.id}' nicht gefunden oder Zugriff verweigert.`);
        }

        const contact = contactRes.rows[0]!;

        // Organisation laden
        let organization: CrmOrganizationEntity | null = null;
        if (contact.organization_id) {
          const orgRes = await client.query<CrmOrganizationEntity>(
            `SELECT * FROM crm_organizations WHERE id = $1 AND tenant_id = $2`,
            [contact.organization_id, ctx.tenantId]
          );
          organization = orgRes.rows[0] || null;
        }

        // Aktivitäten laden
        const actRes = await client.query<CrmActivityEntity>(
          `SELECT * FROM crm_activities WHERE contact_id = $1 AND tenant_id = $2 ORDER BY activity_date DESC LIMIT 50`,
          [input.id, ctx.tenantId]
        );

        return {
          data: {
            ...contact,
            organization,
            activities: actRes.rows,
          },
        };
      },
    },

    // -------------------------------------------------------------------------
    // 3. READ: organizations.list
    // -------------------------------------------------------------------------
    {
      id: 'organizations.list',
      name: 'Organisationen auflisten',
      description: 'Gibt Organisationen gefiltert nach Art oder Suchbegriff zurück',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          query: { type: 'string' },
        },
      },
      handler: async (input: OrganizationsListInput = {}, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        let sql = `SELECT * FROM crm_organizations WHERE tenant_id = $1`;
        const params: any[] = [ctx.tenantId];
        let pIndex = 2;

        if (input.type) {
          sql += ` AND type = $${pIndex++}`;
          params.push(input.type);
        }

        if (input.query && input.query.trim().length > 0) {
          const q = `%${input.query.trim().toLowerCase()}%`;
          sql += ` AND (LOWER(name) LIKE $${pIndex} OR LOWER(COALESCE(vat_id, '')) LIKE $${pIndex})`;
          params.push(q);
          pIndex++;
        }

        sql += ` ORDER BY name ASC`;

        const res = await client.query<CrmOrganizationEntity>(sql, params);
        return {
          data: res.rows,
        };
      },
    },

    // -------------------------------------------------------------------------
    // 4. READ: organization.get
    // -------------------------------------------------------------------------
    {
      id: 'organization.get',
      name: 'Organisation abrufen',
      description: 'Ruft Organisationsdetails inklusive Kontakten und Aktivitäten ab',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
      handler: async (input: OrganizationGetInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const orgRes = await client.query<CrmOrganizationEntity>(
          `SELECT * FROM crm_organizations WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );

        if (orgRes.rows.length === 0) {
          throw new Error(`Organisation '${input.id}' nicht gefunden oder Zugriff verweigert.`);
        }

        const org = orgRes.rows[0]!;

        // Kontakte laden
        const contactsRes = await client.query<CrmContactEntity>(
          `SELECT * FROM crm_contacts WHERE organization_id = $1 AND tenant_id = $2 AND is_anonymized = false ORDER BY last_name ASC`,
          [input.id, ctx.tenantId]
        );

        // Aktivitäten laden
        const actRes = await client.query<CrmActivityEntity>(
          `SELECT * FROM crm_activities WHERE organization_id = $1 AND tenant_id = $2 ORDER BY activity_date DESC LIMIT 50`,
          [input.id, ctx.tenantId]
        );

        return {
          data: {
            ...org,
            contacts: contactsRes.rows,
            activities: actRes.rows,
          },
        };
      },
    },

    // -------------------------------------------------------------------------
    // 5. CHANGE: organization.create (approval: agents)
    // -------------------------------------------------------------------------
    {
      id: 'organization.create',
      name: 'Organisation anlegen',
      description: 'Erstellt eine neue CRM-Organisation (Kunde, Partner, Förderer, Lieferant, Behörde)',
      kind: 'change',
      dataClass: 'internal',
      approval: 'agents',
      fourEyes: false,
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          legalForm: { type: 'string' },
          address: { type: 'object', properties: { street: { type: 'string' }, zip: { type: 'string' }, city: { type: 'string' }, country: { type: 'string' } } },
          vatId: { type: 'string' },
          type: { type: 'string' },
          website: { type: 'string' },
        },
        required: ['name', 'type'],
      },
      plan: async (input: OrganizationCreateInput) => {
        return {
          title: `Neue CRM-Organisation anlegen: ${input.name} (${input.type})`,
          category: 'CRM',
          confidence: 1.0,
          changes: [
            {
              type: 'insert',
              table: 'crm_organizations',
              data: { name: input.name, type: input.type },
            },
          ],
        };
      },
      handler: async (input: OrganizationCreateInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const id = randomUUID();
        const addressJson = JSON.stringify(input.address || {});

        const res = await client.query<CrmOrganizationEntity>(
          `INSERT INTO crm_organizations (
             id, tenant_id, name, legal_form, address, vat_id, type, website, created_by, created_at, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
           RETURNING *`,
          [
            id,
            ctx.tenantId,
            input.name,
            input.legalForm || null,
            addressJson,
            input.vatId || null,
            input.type,
            input.website || null,
            ctx.userId,
          ]
        );

        const created = res.rows[0]!;

        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'CRM_ORGANIZATION_CREATED',
          actor: ctx.userId,
          payload: {
            organizationId: id,
            name: input.name,
            type: input.type,
          },
        });

        return {
          data: created,
          changes: [
            {
              type: 'insert',
              table: 'crm_organizations',
              key: id,
              data: created,
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 6. CHANGE: organization.update (approval: agents)
    // -------------------------------------------------------------------------
    {
      id: 'organization.update',
      name: 'Organisation aktualisieren',
      description: 'Aktualisiert Stammdaten einer bestehenden CRM-Organisation',
      kind: 'change',
      dataClass: 'internal',
      approval: 'agents',
      fourEyes: false,
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          legalForm: { type: 'string' },
          address: { type: 'object', properties: { street: { type: 'string' }, zip: { type: 'string' }, city: { type: 'string' }, country: { type: 'string' } } },
          vatId: { type: 'string' },
          type: { type: 'string' },
          website: { type: 'string' },
        },
        required: ['id'],
      },
      plan: async (input: OrganizationUpdateInput) => {
        return {
          title: `CRM-Organisation aktualisieren: ID ${input.id}`,
          category: 'CRM',
          confidence: 1.0,
          changes: [
            {
              type: 'update',
              table: 'crm_organizations',
              key: input.id,
            },
          ],
        };
      },
      handler: async (input: OrganizationUpdateInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const existingRes = await client.query<CrmOrganizationEntity>(
          `SELECT * FROM crm_organizations WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );
        if (existingRes.rows.length === 0) {
          throw new Error(`Organisation '${input.id}' nicht gefunden oder Zugriff verweigert.`);
        }
        const current = existingRes.rows[0]!;

        const updatedName = input.name ?? current.name;
        const updatedLegalForm = input.legalForm ?? current.legal_form;
        const updatedAddress = input.address ? JSON.stringify(input.address) : (typeof current.address === 'string' ? current.address : JSON.stringify(current.address));
        const updatedVatId = input.vatId ?? current.vat_id;
        const updatedType = input.type ?? current.type;
        const updatedWebsite = input.website ?? current.website;

        const res = await client.query<CrmOrganizationEntity>(
          `UPDATE crm_organizations
           SET name = $1, legal_form = $2, address = $3, vat_id = $4, type = $5, website = $6, updated_at = NOW()
           WHERE id = $7 AND tenant_id = $8
           RETURNING *`,
          [
            updatedName,
            updatedLegalForm,
            updatedAddress,
            updatedVatId,
            updatedType,
            updatedWebsite,
            input.id,
            ctx.tenantId,
          ]
        );

        const updated = res.rows[0]!;

        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'CRM_ORGANIZATION_UPDATED',
          actor: ctx.userId,
          payload: {
            organizationId: input.id,
            name: updated.name,
            type: updated.type,
          },
        });

        return {
          data: updated,
          changes: [
            {
              type: 'update',
              table: 'crm_organizations',
              key: input.id,
              data: updated,
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 7. CHANGE: contact.create (approval: agents)
    // -------------------------------------------------------------------------
    {
      id: 'contact.create',
      name: 'Kontakt anlegen',
      description: 'Erstellt einen neuen Kontakt und verknüpft ihn optional mit einer Organisation',
      kind: 'change',
      dataClass: 'internal',
      approval: 'agents',
      fourEyes: false,
      schema: {
        type: 'object',
        properties: {
          organizationId: { type: 'string' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          role: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          marketingConsent: { type: 'boolean' },
          consentSource: { type: 'string' },
        },
        required: ['lastName'],
      },
      plan: async (input: ContactCreateInput) => {
        return {
          title: `Neuen Kontakt anlegen: ${input.firstName ? input.firstName + ' ' : ''}${input.lastName}`,
          category: 'CRM',
          confidence: 1.0,
          changes: [
            {
              type: 'insert',
              table: 'crm_contacts',
              data: { lastName: input.lastName, email: input.email },
            },
          ],
        };
      },
      handler: async (input: ContactCreateInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const id = randomUUID();
        const consentDate = input.marketingConsent ? new Date() : null;

        const res = await client.query<CrmContactEntity>(
          `INSERT INTO crm_contacts (
             id, tenant_id, organization_id, first_name, last_name, role, email, phone,
             marketing_consent, consent_date, consent_source, is_anonymized, created_by, created_at, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, false, $12, NOW(), NOW())
           RETURNING *`,
          [
            id,
            ctx.tenantId,
            input.organizationId || null,
            input.firstName || null,
            input.lastName,
            input.role || null,
            input.email || null,
            input.phone || null,
            input.marketingConsent || false,
            consentDate,
            input.consentSource || (input.marketingConsent ? 'Direkteingabe' : null),
            ctx.userId,
          ]
        );

        const created = res.rows[0]!;

        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'CRM_CONTACT_CREATED',
          actor: ctx.userId,
          payload: {
            contactId: id,
            organizationId: input.organizationId || null,
            hasEmail: Boolean(input.email),
          },
        });

        return {
          data: created,
          changes: [
            {
              type: 'insert',
              table: 'crm_contacts',
              key: id,
              data: created,
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 8. CHANGE: contact.update (approval: agents)
    // -------------------------------------------------------------------------
    {
      id: 'contact.update',
      name: 'Kontakt aktualisieren',
      description: 'Aktualisiert die Kontaktdaten einer Person',
      kind: 'change',
      dataClass: 'internal',
      approval: 'agents',
      fourEyes: false,
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          organizationId: { type: 'string' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          role: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          marketingConsent: { type: 'boolean' },
          consentSource: { type: 'string' },
        },
        required: ['id'],
      },
      plan: async (input: ContactUpdateInput) => {
        return {
          title: `Kontakt aktualisieren: ID ${input.id}`,
          category: 'CRM',
          confidence: 1.0,
          changes: [
            {
              type: 'update',
              table: 'crm_contacts',
              key: input.id,
            },
          ],
        };
      },
      handler: async (input: ContactUpdateInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const existingRes = await client.query<CrmContactEntity>(
          `SELECT * FROM crm_contacts WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );
        if (existingRes.rows.length === 0) {
          throw new Error(`Kontakt '${input.id}' nicht gefunden oder Zugriff verweigert.`);
        }
        const current = existingRes.rows[0]!;

        if (current.is_anonymized) {
          throw new Error(`Kontakt '${input.id}' wurde per DSGVO anonymisiert und kann nicht bearbeitet werden.`);
        }

        const orgId = input.organizationId !== undefined ? input.organizationId : current.organization_id;
        const firstName = input.firstName !== undefined ? input.firstName : current.first_name;
        const lastName = input.lastName !== undefined ? input.lastName : current.last_name;
        const role = input.role !== undefined ? input.role : current.role;
        const email = input.email !== undefined ? input.email : current.email;
        const phone = input.phone !== undefined ? input.phone : current.phone;
        const marketingConsent = input.marketingConsent !== undefined ? input.marketingConsent : current.marketing_consent;
        const consentDate = input.marketingConsent && !current.marketing_consent ? new Date() : current.consent_date;
        const consentSource = input.consentSource !== undefined ? input.consentSource : current.consent_source;

        const res = await client.query<CrmContactEntity>(
          `UPDATE crm_contacts
           SET organization_id = $1, first_name = $2, last_name = $3, role = $4, email = $5, phone = $6,
               marketing_consent = $7, consent_date = $8, consent_source = $9, updated_at = NOW()
           WHERE id = $10 AND tenant_id = $11
           RETURNING *`,
          [
            orgId,
            firstName,
            lastName,
            role,
            email,
            phone,
            marketingConsent,
            consentDate,
            consentSource,
            input.id,
            ctx.tenantId,
          ]
        );

        const updated = res.rows[0]!;

        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'CRM_CONTACT_UPDATED',
          actor: ctx.userId,
          payload: {
            contactId: input.id,
            organizationId: orgId,
          },
        });

        return {
          data: updated,
          changes: [
            {
              type: 'update',
              table: 'crm_contacts',
              key: input.id,
              data: updated,
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 9. CHANGE: activity.add (approval: agents)
    // -------------------------------------------------------------------------
    {
      id: 'activity.add',
      name: 'Aktivität erfassen',
      description: 'Erfasst eine Interaktion (Notiz, Anruf, Meeting, E-Mail, Modul-Verweis) für CRM',
      kind: 'change',
      dataClass: 'internal',
      approval: 'agents',
      fourEyes: false,
      schema: {
        type: 'object',
        properties: {
          organizationId: { type: 'string' },
          contactId: { type: 'string' },
          type: { type: 'string' },
          notes: { type: 'string' },
          moduleRef: { type: 'object', properties: { module: { type: 'string' }, objectId: { type: 'string' }, type: { type: 'string' } }, required: ['module', 'objectId'] },
          activityDate: { type: 'string' },
        },
        required: ['type', 'notes'],
        anyOf: [
          { properties: { organizationId: { type: 'string' } }, required: ['organizationId'], additionalProperties: true },
          { properties: { contactId: { type: 'string' } }, required: ['contactId'], additionalProperties: true },
        ],
      },
      plan: async (input: ActivityAddInput) => {
        return {
          title: `CRM-Aktivität erfassen: ${input.type} für Organisation ${input.organizationId}`,
          category: 'CRM',
          confidence: 1.0,
          changes: [
            {
              type: 'insert',
              table: 'crm_activities',
              data: { type: input.type, organizationId: input.organizationId },
            },
          ],
        };
      },
      handler: async (input: ActivityAddInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const id = randomUUID();
        const activityDate = input.activityDate ? new Date(input.activityDate) : new Date();
        const moduleRefJson = input.moduleRef ? JSON.stringify(input.moduleRef) : null;

        const res = await client.query<CrmActivityEntity>(
          `INSERT INTO crm_activities (
             id, tenant_id, organization_id, contact_id, type, activity_date, notes, module_ref, created_by, created_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
           RETURNING *`,
          [
            id,
            ctx.tenantId,
            input.organizationId,
            input.contactId || null,
            input.type,
            activityDate,
            input.notes,
            moduleRefJson,
            ctx.userId,
          ]
        );

        const created = res.rows[0]!;

        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'CRM_ACTIVITY_ADDED',
          actor: ctx.userId,
          payload: {
            activityId: id,
            organizationId: input.organizationId,
            contactId: input.contactId || null,
            type: input.type,
            moduleRef: input.moduleRef || null,
          },
        });

        return {
          data: created,
          changes: [
            {
              type: 'insert',
              table: 'crm_activities',
              key: id,
              data: created,
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 10. CHANGE: contact.delete (approval: always, fourEyes: true) — DSGVO Löschung
    // Art. 17 DSGVO: Anonymisiert Personenbezug in Kontakt und Aktivitäten,
    // Ledger-Eintrag ohne personenbezogene Daten!
    // -------------------------------------------------------------------------
    {
      id: 'contact.delete',
      name: 'Kontakt löschen & DSGVO-Anonymisierung',
      description:
        'Führt das Recht auf Vergessenwerden nach Art. 17 DSGVO aus: Anonymisiert Kontakt und verknüpfte Aktivitäten (Vier-Augen-Prinzip)',
      kind: 'change',
      dataClass: 'internal',
      approval: 'always',
      fourEyes: true, // Verfasser != Freigebender
      requiredRoles: ['admin', 'freigeber'],
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['id'],
      },
      plan: async (input: ContactDeleteInput) => {
        return {
          title: `DSGVO-Löschung für Kontakt ID ${input.id} anfordern`,
          category: 'CRM',
          confidence: 1.0,
          changes: [
            {
              type: 'anonymize',
              table: 'crm_contacts',
              key: input.id,
              description: 'Personenbezogene Daten (Name, E-Mail, Telefon) DSGVO-konform anonymisieren',
            },
            {
              type: 'anonymize',
              table: 'crm_activities',
              description: 'Personenbezogene Aktivitätsnotizen dieses Kontakts anonymisieren',
            },
          ],
        };
      },
      handler: async (input: ContactDeleteInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const contactRes = await client.query<CrmContactEntity>(
          `SELECT * FROM crm_contacts WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );
        if (contactRes.rows.length === 0) {
          throw new Error(`Kontakt '${input.id}' nicht gefunden oder Zugriff verweigert.`);
        }

        // 0. Bezeichner des Kontakts sammeln, um ihn auch in Ledger-Payloads und
        // Freigabe-Vorschlägen zu finden (Ledger-Kette selbst enthält nur Verweis + HMAC)
        const c = contactRes.rows[0]!;

        // 0a. Telefonie: Anrufe des Kontakts anonymisieren (Modulaufruf); gibt die Rufnummern zurück,
        // damit auch Ledger-Payloads und Freigabe-Vorschläge mit diesen Nummern anonymisiert werden.
        // Ist das Telefonie-Modul nicht registriert, entfällt der Schritt.
        let callNumbers: string[] = [];
        if (ctx.modules) {
          try {
            const tel = await ctx.modules.call<{ contactId: string }, { numbers: string[] }>(
              'telefonie',
              'calls.anonymize',
              { contactId: input.id }
            );
            callNumbers = (tel.data?.numbers ?? []).filter((n) => n.replace(/\D/g, '').length >= 5);
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            if (!msg.includes('nicht in der Registry registriert')) throw err;
          }
        }

        const needles = [input.id, c.email, c.phone, c.last_name, ...callNumbers].filter(
          (v): v is string => typeof v === 'string' && v.trim().length > 0
        );

        // 1. Kontakt anonymisieren
        await client.query(
          `UPDATE crm_contacts
           SET first_name = NULL,
               last_name = 'Anonymisiert (DSGVO)',
               email = NULL,
               phone = NULL,
               marketing_consent = false,
               consent_date = NULL,
               consent_source = NULL,
               is_anonymized = true,
               updated_at = NOW()
           WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );

        // 2. Alle verknüpften Aktivitäten anonymisieren
        const actUpdateRes = await client.query(
          `UPDATE crm_activities
           SET notes = '[DSGVO-gelöscht: Personenbezogene Notizen entfernt]'
           WHERE contact_id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );

        // 2b. Ledger-Payloads und Freigabe-Vorschläge (offene werden verworfen) mit Personenbezug anonymisieren
        const payloadsAnonymized = await ledgerService.anonymizePayloads(
          client as any,
          ctx.tenantId,
          needles
        );
        await client.query(
          `UPDATE freigabe_items
           SET ai_proposal = (ai_proposal - 'input' - 'changes') || '{"anonymized": true}'::jsonb,
               status = CASE WHEN status = 'PENDING' THEN 'REJECTED' ELSE status END,
               rejection_note = CASE WHEN status = 'PENDING' THEN 'DSGVO-Löschung: Vorschlag mit Personenbezug verworfen' ELSE rejection_note END
           WHERE tenant_id = $1 AND id <> COALESCE($3, '')
             AND EXISTS (
               SELECT 1 FROM unnest($2::text[]) AS n
               WHERE position(lower(n) IN lower(ai_proposal::text)) > 0
             )`,
          [ctx.tenantId, needles.map((n) => n.toLowerCase()), ctx.approvalId ?? null]
        );

        // 3. Ledger-Eintrag strikt OHNE personenbezogene Daten (kein Name, keine E-Mail)
        await ledgerService.appendEventWithPayload(client as any, {
          tenantId: ctx.tenantId,
          eventType: 'CRM_CONTACT_DELETED_DSGVO',
          actor: ctx.userId,
          payload: {
            contactId: input.id,
            activitiesAnonymizedCount: actUpdateRes.rowCount || 0,
            ledgerPayloadsAnonymized: payloadsAnonymized,
            reason: input.reason || 'Art. 17 DSGVO Löschantrag',
            timestamp: new Date().toISOString(),
          },
        });

        return {
          data: {
            id: input.id,
            status: 'ANONYMIZED_DSGVO',
            activitiesAnonymized: actUpdateRes.rowCount || 0,
          },
          changes: [
            {
              type: 'anonymize',
              table: 'crm_contacts',
              key: input.id,
            },
            {
              type: 'anonymize',
              table: 'crm_activities',
              key: input.id,
            },
          ],
        };
      },
    },

    // -------------------------------------------------------------------------
    // 11. READ: contact.export — DSGVO-Auskunft (Art. 15 DSGVO)
    // -------------------------------------------------------------------------
    {
      id: 'contact.export',
      name: 'DSGVO-Datenauskunft',
      description: 'Exportiert alle zu einer Person gespeicherten personenbezogenen Daten strukturiert als JSON (Art. 15 DSGVO)',
      kind: 'read',
      dataClass: 'internal',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
      handler: async (input: ContactExportInput, ctx) => {
        const client = ctx.dbClient;
        if (!client) throw new Error('Database client missing in execution context.');

        const contactRes = await client.query<CrmContactEntity>(
          `SELECT * FROM crm_contacts WHERE id = $1 AND tenant_id = $2`,
          [input.id, ctx.tenantId]
        );
        if (contactRes.rows.length === 0) {
          throw new Error(`Kontakt '${input.id}' nicht gefunden oder Zugriff verweigert.`);
        }
        const contact = contactRes.rows[0]!;

        let org: CrmOrganizationEntity | null = null;
        if (contact.organization_id) {
          const orgRes = await client.query<CrmOrganizationEntity>(
            `SELECT * FROM crm_organizations WHERE id = $1 AND tenant_id = $2`,
            [contact.organization_id, ctx.tenantId]
          );
          org = orgRes.rows[0] || null;
        }

        const actRes = await client.query<CrmActivityEntity>(
          `SELECT * FROM crm_activities WHERE contact_id = $1 AND tenant_id = $2 ORDER BY activity_date DESC`,
          [input.id, ctx.tenantId]
        );

        const exportData = {
          dsgvoArticle: 'Art. 15 DSGVO (Auskunftsrecht der betroffenen Person)',
          exportTimestamp: new Date().toISOString(),
          tenantId: ctx.tenantId,
          personalData: {
            id: contact.id,
            firstName: contact.first_name,
            lastName: contact.last_name,
            email: contact.email,
            phone: contact.phone,
            role: contact.role,
            isAnonymized: contact.is_anonymized,
            createdAt: contact.created_at,
            updatedAt: contact.updated_at,
          },
          organization: org
            ? {
                id: org.id,
                name: org.name,
                legalForm: org.legal_form,
                type: org.type,
              }
            : null,
          consents: {
            marketingConsent: contact.marketing_consent,
            consentDate: contact.consent_date,
            consentSource: contact.consent_source,
          },
          activities: actRes.rows.map((a) => ({
            id: a.id,
            type: a.type,
            activityDate: a.activity_date,
            notes: a.notes,
            moduleRef: a.module_ref,
          })),
        };

        return {
          data: exportData,
        };
      },
    },
  ],
});

registerModule(crmModule);
