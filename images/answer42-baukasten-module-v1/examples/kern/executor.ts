import { Pool, PoolClient } from 'pg';
import { randomUUID } from 'node:crypto';
import { withTenantContext, createPgPool } from '@betriebsruhe/db';
import { AuthenticatedSession } from '@betriebsruhe/auth';
import { ledgerService, LedgerEventRecord, canonicalJsonStringify } from '@betriebsruhe/ledger';
import {
  OmniRouteClient,
  inferenceClient,
  DATA_CLASS_RANKS,
} from '@betriebsruhe/inference';
import {
  ContextInference,
  ContextModules,
  DataClass,
  ExecutionContext,
  InferenceChatInput,
  ModuleDefinition,
  ModuleExecutionResponse,
  OperationDefinition,
  OperationPlanResult,
  PendingFreigabeItemData,
} from './types.js';
import { ModuleRegistry, moduleRegistry } from './registry.js';
import { validateOperationInput } from './validation.js';

export interface ExecutorOptions {
  pool?: Pool;
  registry?: ModuleRegistry;
  inferenceClient?: OmniRouteClient;
}

export interface ExecuteOperationOptions {
  dryRun?: boolean;
}

export function createInferenceContext(
  mod: ModuleDefinition,
  op: OperationDefinition,
  session: { tenantId: string; userId: string; role: string },
  client?: PoolClient,
  infClient?: OmniRouteClient
): ContextInference {
  const activeClient = infClient || inferenceClient;
  const opDataClass = op.dataClass || 'sensitive';
  const opRank = DATA_CLASS_RANKS[opDataClass] ?? 3;

  return {
    async chat(req: InferenceChatInput) {
      let effectiveClass: DataClass = opDataClass;
      if (req.dataClass) {
        const reqRank = DATA_CLASS_RANKS[req.dataClass] ?? 3;
        // Handler kann die Klasse nur erhöhen (z.B. von internal auf sensitive), nie senken
        const chosenRank = Math.max(opRank, reqRank);
        if (chosenRank >= 3) effectiveClass = 'sensitive';
        else if (chosenRank === 2) effectiveClass = 'internal';
        else effectiveClass = 'public';
      }

      return await activeClient.chat({
        ...req,
        tenantId: session.tenantId,
        module: mod.id,
        dataClass: effectiveClass,
        dbClient: client,
      });
    },
    async models() {
      return await activeClient.listModels();
    },
  };
}

export function createModulesContext(
  callingMod: ModuleDefinition,
  callingOp: OperationDefinition,
  session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
    isMachineUser?: boolean;
    claims?: Record<string, unknown>;
  },
  client: PoolClient,
  registry: ModuleRegistry,
  infClient?: OmniRouteClient,
  parentExecution?: {
    isApproved?: boolean;
    parentLedgerEventId?: string;
  }
): ContextModules {
  return {
    async call<TInput = unknown, TData = unknown>(
      moduleId: string,
      operationId: string,
      input: TInput
    ): Promise<ModuleExecutionResponse<TData>> {
      const lookup = registry.getOperation(moduleId, operationId);
      if (!lookup) {
        throw new Error(
          `Modul-Vertrag Fehler: Ziel-Operation '${operationId}' im Modul '${moduleId}' nicht in der Registry registriert!`
        );
      }
      const { module: targetMod, operation: targetOp } = lookup;

      // 1. Rollenprüfung gegen die Ziel-Operation
      if (targetOp.requiredRoles && targetOp.requiredRoles.length > 0) {
        if (!targetOp.requiredRoles.includes(session.role)) {
          throw new Error(
            `Forbidden: Rolle '${session.role}' ist nicht autorisiert für Ziel-Operation '${targetOp.id}' (erforderlich: ${targetOp.requiredRoles.join(', ')}).`
          );
        }
      }

      // 2. Datenklasse = höhere von Aufrufer und Ziel
      const callingDataClass = callingOp.dataClass || 'sensitive';
      const targetDataClass = targetOp.dataClass || 'sensitive';
      const callingRank = DATA_CLASS_RANKS[callingDataClass] ?? 3;
      const targetRank = DATA_CLASS_RANKS[targetDataClass] ?? 3;
      const effectiveRank = Math.max(callingRank, targetRank);
      const effectiveDataClass: DataClass =
        effectiveRank >= 3 ? 'sensitive' : effectiveRank === 2 ? 'internal' : 'public';

      // 3. A child mutation may only inherit an already authorized parent change.
      if (targetOp.kind === 'change' && !parentExecution?.isApproved) {
        throw new Error(
          'Forbidden: Change-Operationen dürfen über ctx.modules.call nur im Rahmen einer freigegebenen Eltern-Operation ausgeführt werden.'
        );
      }

      // Validate after authorization, but before target planning, execution, or ledger writes.
      validateOperationInput(targetOp, input);

      // 4. Kind-Kontext erzeugen
      const childInference = createInferenceContext(
        targetMod,
        { ...targetOp, dataClass: effectiveDataClass },
        session,
        client,
        infClient
      );

      const childModules = createModulesContext(
        targetMod,
        targetOp,
        session,
        client,
        registry,
        infClient,
        {
          isApproved: parentExecution?.isApproved,
          parentLedgerEventId: parentExecution?.parentLedgerEventId,
        }
      );

      const childCtx: ExecutionContext = {
        tenantId: session.tenantId,
        userId: session.userId,
        role: session.role,
        dbClient: client,
        dryRun: false,
        inference: childInference,
        modules: childModules,
        auth: { bearerToken: (session as any).bearerToken },
        parentLedgerEventId: parentExecution?.parentLedgerEventId,
        isApproved: parentExecution?.isApproved,
      };

      // 5. Handler ausführen (in derselben Transaktion / Verbindung)
      const handlerResult = await targetOp.handler(input, childCtx);

      // 6. Bei Change-Operation: Ledger-Eintrag für Ziel-Operation mit Verweis auf Eltern-Operation
      let ledgerRecord: LedgerEventRecord | undefined;
      if (targetOp.kind === 'change') {
        ledgerRecord = await ledgerService.appendEventWithPayload(client, {
          tenantId: session.tenantId,
          eventType: `${targetMod.id.toUpperCase()}_${targetOp.id.toUpperCase().replace(/\./g, '_')}_EXECUTED`,
          actor: session.userId,
          payload: {
            moduleId: targetMod.id,
            operationId: targetOp.id,
            input,
            changes: handlerResult.changes,
            data: handlerResult.data,
            triggeredBy: {
              moduleId: callingMod.id,
              operationId: callingOp.id,
              parentLedgerEventId: parentExecution?.parentLedgerEventId,
            },
          },
        });
      }

      return {
        status: targetOp.kind === 'read' ? 'ok' : 'done',
        module: targetMod.id,
        tenant: session.tenantId,
        changes: handlerResult.changes,
        approvals: null,
        audit: {
          directModuleCall: true,
          triggeredBy: `${callingMod.id}:${callingOp.id}`,
          ledgerEventId: ledgerRecord?.id,
          parentLedgerEventId: parentExecution?.parentLedgerEventId,
        },
        data: handlerResult.data as TData,
      };
    },
  };
}

/**
 * Dienstrollen mit fester Erlaubnisliste. Der Anrufmonitor (Rolle 'telefonie') darf ausschließlich
 * Anrufe einpflegen, keine Freigaben erteilen und nichts anderes ausführen.
 */
const SERVICE_ROLE_ALLOWLIST: Record<string, string[]> = {
  telefonie: ['telefonie:call.ingest'],
};

export class ModuleExecutor {
  private pool: Pool;
  private registry: ModuleRegistry;
  private inferenceClient: OmniRouteClient;

  constructor(options: ExecutorOptions = {}) {
    this.pool = options.pool || createPgPool();
    this.registry = options.registry || moduleRegistry;
    this.inferenceClient = options.inferenceClient || inferenceClient;
  }

  createInferenceContext(
    mod: ModuleDefinition,
    op: OperationDefinition,
    session: { tenantId: string; userId: string; role: string },
    client?: PoolClient
  ): ContextInference {
    return createInferenceContext(mod, op, session, client, this.inferenceClient);
  }

  createModulesContext(
    callingMod: ModuleDefinition,
    callingOp: OperationDefinition,
    session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
      isMachineUser?: boolean;
      claims?: Record<string, unknown>;
    },
    client: PoolClient,
    parentExecution?: {
      isApproved?: boolean;
      parentLedgerEventId?: string;
    }
  ): ContextModules {
    return createModulesContext(
      callingMod,
      callingOp,
      session,
      client,
      this.registry,
      this.inferenceClient,
      parentExecution
    );
  }

  /**
   * Helper to identify machine users / service accounts.
   * Der Status isMachineUser wird strikt durch resolveTenantSession / MCP gesetzt.
   * Keine heuristische Claim-Raterei im Executor.
   */
  private isMachineSession(
    session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
      isMachineUser?: boolean;
      claims?: Record<string, unknown>;
    }
  ): boolean {
    return Boolean(session.isMachineUser);
  }

  /**
   * Executes a module operation or initiates the 4-stage change workflow.
   */
  async executeOperation(
    moduleId: string,
    operationId: string,
    input: unknown,
    session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
      isMachineUser?: boolean;
      claims?: Record<string, unknown>;
    },
    options: ExecuteOperationOptions = {}
  ): Promise<ModuleExecutionResponse> {
    const lookup = this.registry.getOperation(moduleId, operationId);

    if (!lookup) {
      return {
        status: 'failed',
        module: moduleId,
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: `Operation '${operationId}' not found in module '${moduleId}'` },
        data: { error: `Operation '${operationId}' in module '${moduleId}' is not registered.` },
      };
    }

    const { module: mod, operation: op } = lookup;

    // Dienstkonten mit fester Erlaubnisliste (z. B. Anrufmonitor): dürfen nur die genannten Operationen ausführen
    const allowedForRole = SERVICE_ROLE_ALLOWLIST[session.role];
    if (allowedForRole && !allowedForRole.includes(`${mod.id}:${op.id}`)) {
      return {
        status: 'failed',
        module: mod.id,
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: `Forbidden: Dienstrolle '${session.role}' darf '${mod.id}:${op.id}' nicht ausführen.` },
        data: { error: `Forbidden: Dienstrolle '${session.role}' darf '${mod.id}:${op.id}' nicht ausführen.` },
      };
    }

    // Check operation-level role permissions if specified
    if (op.requiredRoles && op.requiredRoles.length > 0) {
      if (op.kind === 'read' && !op.requiredRoles.includes(session.role)) {
        return {
          status: 'failed',
          module: mod.id,
          tenant: session.tenantId,
          changes: null,
          approvals: null,
          audit: {
            error: `Access denied: role '${session.role}' is not in requiredRoles [${op.requiredRoles.join(', ')}]`,
          },
          data: { error: 'Forbidden: Insufficient role permissions for read operation.' },
        };
      }
    }

    if (
      op.kind === 'change' && (op.approval || 'always') === 'agents' && !this.isMachineSession(session) &&
      op.requiredRoles && op.requiredRoles.length > 0 && !op.requiredRoles.includes(session.role)
    ) {
      const message = `Access denied: role '${session.role}' is not authorized to execute '${mod.id}:${op.id}'`;
      return {
        status: 'failed', module: mod.id, tenant: session.tenantId, changes: null, approvals: null,
        audit: { error: message }, data: { error: message },
      };
    }

    try {
      validateOperationInput(op, input);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        status: 'failed',
        module: mod.id,
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: message },
        data: { error: message },
      };
    }

    // -------------------------------------------------------------------------
    // 1. READ OPERATIONS: Direct execution within PostgreSQL RLS context
    // -------------------------------------------------------------------------
    if (op.kind === 'read') {
      const startTime = Date.now();
      try {
        const result = await withTenantContext(this.pool, session, async (client) => {
          return await op.handler(input, {
            tenantId: session.tenantId,
            userId: session.userId,
            role: session.role,
            dbClient: client,
            dryRun: false,
            inference: this.createInferenceContext(mod, op, session, client),
            modules: this.createModulesContext(mod, op, session, client, { isApproved: false }),
            auth: { bearerToken: (session as any).bearerToken },
          });
        });

        return {
          status: 'ok',
          module: mod.id,
          tenant: session.tenantId,
          changes: null,
          approvals: null,
          audit: {
            executionTimeMs: Date.now() - startTime,
            executedAt: new Date().toISOString(),
          },
          data: result.data,
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          status: 'failed',
          module: mod.id,
          tenant: session.tenantId,
          changes: null,
          approvals: null,
          audit: { error: message },
          data: { error: message },
        };
      }
    }

    // -------------------------------------------------------------------------
    // 2. CHANGE OPERATIONS — STAGE 1: Probelauf (Dry-Run / Needs-Approval)
    // -------------------------------------------------------------------------
    try {
      return await withTenantContext(this.pool, session, async (client) => {
        if (!op.plan) {
          throw new Error(`MODULE_CONTRACT_ERROR: Change-Operation '${mod.id}:${op.id}' hat keine plan-Funktion (fail-closed).`);
        }
        const planResult: OperationPlanResult = await op.plan(input, {
          tenantId: session.tenantId,
          userId: session.userId,
          role: session.role,
          dbClient: client,
          dryRun: true,
          inference: this.createInferenceContext(mod, op, session, client),
          modules: this.createModulesContext(mod, op, session, client, { isApproved: false }),
          auth: { bearerToken: (session as any).bearerToken },
        });

        // PURE DRY-RUN: Erzeugt KEIN FreigabeItem und KEINE DB-Änderung!
        if (options.dryRun) {
          return {
            status: 'dry-run',
            module: mod.id,
            tenant: session.tenantId,
            changes: planResult.changes,
            approvals: null, // Reine Dry-Run-Antwort enthält keine approvalId
            audit: {
              stage: 'dry-run',
              dryRun: true,
              proposedBy: session.userId,
              createdAt: new Date().toISOString(),
            },
            data: {
              message: 'Probelauf (dry-run) erfolgreich durchgeführt. Keine persistenten Daten angelegt.',
            },
          };
        }

        const approvalPolicy = op.approval || 'always';
        const isMachine = this.isMachineSession(session);

        // ---------------------------------------------------------------------
        // DIREKTE AUSFÜHRUNG FÜR MENSCHLICHE NUTZER (approval: 'agents')
        // Menschliche Nutzer (isMachineUser === false) führen direkt aus:
        // Probelauf intern berechnet -> Ausführen -> Verify -> SHA-256 Ledger
        // ---------------------------------------------------------------------
        if (approvalPolicy === 'agents' && !isMachine) {
          const executionResult = await op.handler(input, {
            tenantId: session.tenantId,
            userId: session.userId,
            role: session.role,
            dbClient: client,
            dryRun: false,
            inference: this.createInferenceContext(mod, op, session, client),
            modules: this.createModulesContext(mod, op, session, client, { isApproved: true }),
            auth: { bearerToken: (session as any).bearerToken },
            isApproved: true,
          });

          // Write to persistent SHA-256 Ledger
          const ledgerRecord: LedgerEventRecord = await ledgerService.appendEventWithPayload(client, {
            tenantId: session.tenantId,
            eventType: `${mod.id.toUpperCase()}_${op.id.toUpperCase().replace(/\./g, '_')}_EXECUTED`,
            actor: session.userId,
            payload: {
              moduleId: mod.id,
              operationId: op.id,
              input,
              changes: executionResult.changes ?? planResult.changes,
              data: executionResult.data,
            },
          });

          // Verification post-check
          let verificationPassed = true;
          if (op.verify) {
            verificationPassed = await op.verify(executionResult, {
              tenantId: session.tenantId,
              userId: session.userId,
              role: session.role,
              dbClient: client,
            });
            if (!verificationPassed) {
              throw new Error(`Verification post-check failed for operation '${op.id}'.`);
            }
          }

          return {
            status: 'done',
            module: mod.id,
            tenant: session.tenantId,
            changes: executionResult.changes ?? planResult.changes,
            approvals: null,
            audit: {
              stage: 'completed',
              directExecution: true,
              verified: verificationPassed,
              ledgerEventId: ledgerRecord.id,
              ledgerSequenceNumber: String(ledgerRecord.sequence_number),
              ledgerCurrentHash: ledgerRecord.current_hash,
              ledgerPrevHash: ledgerRecord.prev_hash,
            },
            data: executionResult.data,
          };
        }

        // NEEDS-APPROVAL VARIANTE: Erzeugt einen PENDING-Eintrag mit expires_at (Default 7 Tage)
        const approvalId = randomUUID();
        const requiredRoles = op.requiredRoles && op.requiredRoles.length > 0 ? op.requiredRoles : ['admin'];
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        const proposalPayload: PendingFreigabeItemData = {
          id: approvalId,
          moduleId: mod.id,
          operationId: op.id,
          input,
          changes: planResult.changes,
          requiredRoles,
          createdBy: session.userId,
          isMachineUser: isMachine,
          createdAt: new Date().toISOString(),
          expiresAt: expiresAt.toISOString(),
        };

        // Create Freigabe-Item in PostgreSQL under strict tenant isolation
        await client.query(
          `INSERT INTO freigabe_items (
             id, tenant_id, title, category, confidence, status, ai_proposal, expires_at, created_at
           ) VALUES ($1, $2, $3, $4, $5, 'PENDING', $6, $7, NOW())`,
          [
            approvalId,
            session.tenantId,
            planResult.title || `${mod.id}:${op.id}`,
            planResult.category || 'SYSTEM',
            planResult.confidence ?? 1.0,
            JSON.stringify(proposalPayload),
            expiresAt,
          ]
        );

        return {
          status: 'needs-approval',
          module: mod.id,
          tenant: session.tenantId,
          changes: planResult.changes,
          approvals: {
            approvalId,
            status: 'PENDING',
            requiredRoles,
            createdBy: session.userId,
            isMachineUser: isMachine,
            createdAt: proposalPayload.createdAt,
            expiresAt: proposalPayload.expiresAt,
          },
          audit: {
            stage: 'needs-approval',
            dryRun: true,
            proposedBy: session.userId,
            isMachineUser: isMachine,
            createdAt: proposalPayload.createdAt,
            expiresAt: proposalPayload.expiresAt,
          },
          data: {
            approvalId,
            message: 'Probelauf erfolgreich. Freigabe durch autorisierte Rolle erforderlich.',
          },
        };
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        status: 'failed',
        module: mod.id,
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: message },
        data: { error: message },
      };
    }
  }

  /**
   * STAGES 2, 3, 4: Freigabe durch autorisierte Rolle -> Ausführen -> Prüfen -> SHA-256 Ledger
   */
  async approveAndExecute(
    approvalId: string,
    session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
      isMachineUser?: boolean;
      claims?: Record<string, unknown>;
    }
  ): Promise<ModuleExecutionResponse> {
    // 1. MASCHINEN- / SERVICE-ACCOUNT CHECK
    if (this.isMachineSession(session) || Boolean(SERVICE_ROLE_ALLOWLIST[session.role])) {
      return {
        status: 'failed',
        module: 'system',
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: {
          rejection: 'MACHINE_USER_FORBIDDEN',
          error: 'Tokens von Service-/Maschinen-Accounts dürfen approveAndExecute nie aufrufen (403).',
        },
        data: {
          error: 'Forbidden: Service/Machine user accounts are not permitted to approve changes. UI user session required.',
        },
      };
    }

    try {
      return await withTenantContext(this.pool, session, async (client) => {
        // Query FreigabeItem under current tenant RLS
        const itemResult = await client.query(
          `SELECT * FROM freigabe_items WHERE id = $1 FOR UPDATE`,
          [approvalId]
        );

        if (itemResult.rows.length === 0) {
          return {
            status: 'failed',
            module: 'unknown',
            tenant: session.tenantId,
            changes: null,
            approvals: null,
            audit: { error: `FreigabeItem '${approvalId}' not found or access denied for tenant.` },
            data: { error: 'FreigabeItem not found or forbidden by tenant isolation.' },
          };
        }

        const item = itemResult.rows[0];

        // EXPIRATION CHECK: PENDING-Einträge mit expires_at
        if (item.expires_at && new Date(item.expires_at).getTime() < Date.now()) {
          await client.query(
            `UPDATE freigabe_items SET status = 'EXPIRED' WHERE id = $1`,
            [approvalId]
          );
          return {
            status: 'failed',
            module: 'unknown',
            tenant: session.tenantId,
            changes: null,
            approvals: { approvalId, status: 'EXPIRED' },
            audit: {
              rejection: 'EXPIRED',
              error: `FreigabeItem '${approvalId}' ist abgelaufen und kann nicht mehr freigegeben werden.`,
            },
            data: {
              error: 'FreigabeItem ist abgelaufen (expired). Neuer Probelauf nötig.',
            },
          };
        }

        if (item.status !== 'PENDING') {
          return {
            status: 'failed',
            module: 'unknown',
            tenant: session.tenantId,
            changes: null,
            approvals: { approvalId, status: item.status },
            audit: { error: `FreigabeItem is already ${item.status}.` },
            data: { error: `Cannot approve item with status '${item.status}'.` },
          };
        }

        const proposal: PendingFreigabeItemData =
          typeof item.ai_proposal === 'string'
            ? JSON.parse(item.ai_proposal)
            : item.ai_proposal;

        // 2. REGISTRY LOOKUP: requiredRoles IMMER aus der Registry, NIE aus ai_proposal!
        const lookup = this.registry.getOperation(proposal.moduleId, proposal.operationId);
        if (!lookup) {
          return {
            status: 'failed',
            module: proposal.moduleId,
            tenant: session.tenantId,
            changes: null,
            approvals: null,
            audit: { error: `Module '${proposal.moduleId}' or operation '${proposal.operationId}' is not registered.` },
            data: { error: 'Module or operation missing during execution.' },
          };
        }

        const { module: mod, operation: op } = lookup;

        const requiredRoles = op.requiredRoles && op.requiredRoles.length > 0 ? op.requiredRoles : ['admin'];

        // STAGE 2: Autorisierungsprüfung gegen Registry-Rollen
        if (!requiredRoles.includes(session.role)) {
          return {
            status: 'failed',
            module: mod.id,
            tenant: session.tenantId,
            changes: null,
            approvals: {
              approvalId,
              status: 'PENDING',
              requiredRoles,
              callerRole: session.role,
            },
            audit: {
              rejection: 'UNAUTHORIZED_ROLE',
              error: `Role '${session.role}' is not authorized to approve this change. Required roles: [${requiredRoles.join(', ')}]`,
            },
            data: {
              error: `Forbidden: role '${session.role}' is not authorized to approve this change. Required: [${requiredRoles.join(', ')}]`,
            },
          };
        }

        // 3. VIER-AUGEN-PRINZIP (fourEyes, Default: true)
        const fourEyes = op.fourEyes !== false;
        if (fourEyes && proposal.createdBy && proposal.createdBy === session.userId) {
          return {
            status: 'failed',
            module: mod.id,
            tenant: session.tenantId,
            changes: null,
            approvals: {
              approvalId,
              status: 'PENDING',
              createdBy: proposal.createdBy,
              approverId: session.userId,
            },
            audit: {
              rejection: 'FOUR_EYES_VIOLATION',
              error: 'Vier-Augen-Prinzip verletzt: Ersteller der Änderung darf die Freigabe nicht selbst erteilen.',
            },
            data: {
              error: 'Forbidden: Vier-Augen-Prinzip verletzt (Ersteller und Freigebender müssen verschieden sein).',
            },
          };
        }

        // Stored proposals are untrusted. Revalidate only after authorization and
        // before replanning, approval state changes, or handler execution.
        try {
          validateOperationInput(op, proposal.input);
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : String(err);
          return {
            status: 'failed',
            module: mod.id,
            tenant: session.tenantId,
            changes: null,
            approvals: { approvalId, status: 'PENDING' },
            audit: { error: message },
            data: { error: message },
          };
        }

        // 4. PLAN BEI FREIGABE NEU BERECHNEN & MIT FREIGEGEBENEN CHANGES VERGLEICHEN
        if (!op.plan) {
          throw new Error(`MODULE_CONTRACT_ERROR: Change-Operation '${mod.id}:${op.id}' hat keine plan-Funktion (fail-closed).`);
        }
        const recomputedPlan: OperationPlanResult = await op.plan(proposal.input, {
          tenantId: session.tenantId,
          userId: session.userId,
          role: session.role,
          dbClient: client,
          dryRun: true,
          inference: this.createInferenceContext(mod, op, session, client),
          modules: this.createModulesContext(mod, op, session, client, { isApproved: false }),
          auth: { bearerToken: (session as any).bearerToken },
        });

        const expectedChangesJson = canonicalJsonStringify(proposal.changes);
        const actualChangesJson = canonicalJsonStringify(recomputedPlan.changes);

        if (expectedChangesJson !== actualChangesJson) {
          await client.query(
            `UPDATE freigabe_items 
             SET status = 'STALE', reviewed_by = $1, reviewed_at = NOW(), rejection_note = $2 
             WHERE id = $3`,
            [session.userId, 'STALE: Geplante Änderungen stimmen nicht mehr mit aktuellem Datenstand überein', approvalId]
          );

          return {
            status: 'stale',
            module: mod.id,
            tenant: session.tenantId,
            changes: {
              stagedChanges: proposal.changes,
              recomputedChanges: recomputedPlan.changes,
            },
            approvals: {
              approvalId,
              status: 'STALE',
              reviewedBy: session.userId,
            },
            audit: {
              state: 'STALE',
              rejection: 'PLAN_STALE',
              error: 'Plan-Abweichung: Die zugrundeliegenden Daten haben sich seit dem Probelauf geändert. Status STALE, neuer Probelauf nötig.',
            },
            data: {
              status: 'STALE',
              error: 'STALE: Geplante Änderungen stimmen nicht mehr mit aktuellem Datenstand überein. Neuer Probelauf nötig.',
            },
          };
        }

        // -----------------------------------------------------------------------
        // STAGE 3: Ausführen (Execution) & Freigabe-Status Update
        // -----------------------------------------------------------------------
        await client.query(
          `UPDATE freigabe_items 
            SET status = 'APPROVED', reviewed_by = $1, reviewed_at = NOW() 
            WHERE id = $2`,
          [session.userId, approvalId]
        );

        const executionResult = await op.handler(proposal.input, {
          tenantId: session.tenantId,
          userId: session.userId,
          role: session.role,
          dbClient: client,
          dryRun: false,
          approvalId,
          inference: this.createInferenceContext(mod, op, session, client),
          modules: this.createModulesContext(mod, op, session, client, {
            isApproved: true,
            parentLedgerEventId: approvalId,
          }),
          auth: { bearerToken: (session as any).bearerToken },
          isApproved: true,
        });

        // Write to persistent SHA-256 Ledger
        const ledgerRecord: LedgerEventRecord = await ledgerService.appendEventWithPayload(client, {
          tenantId: session.tenantId,
          eventType: `${proposal.moduleId.toUpperCase()}_${proposal.operationId.toUpperCase()}_EXECUTED`,
          actor: session.userId,
          payload: {
            approvalId,
            moduleId: proposal.moduleId,
            operationId: proposal.operationId,
            input: proposal.input,
            changes: executionResult.changes ?? proposal.changes,
            data: executionResult.data,
          },
        });

        // -----------------------------------------------------------------------
        // STAGE 4: Prüfen (Verification)
        // -----------------------------------------------------------------------
        let verificationPassed = true;
        if (op.verify) {
          verificationPassed = await op.verify(executionResult, {
            tenantId: session.tenantId,
            userId: session.userId,
            role: session.role,
            dbClient: client,
            approvalId,
          });
          if (!verificationPassed) {
            throw new Error(`Verification post-check failed for operation '${proposal.operationId}'.`);
          }
        }

        return {
          status: 'done',
          module: mod.id,
          tenant: session.tenantId,
          changes: executionResult.changes ?? proposal.changes,
          approvals: {
            approvalId,
            status: 'APPROVED',
            reviewedBy: session.userId,
            reviewedAt: new Date().toISOString(),
          },
          audit: {
            stage: 'completed',
            verified: verificationPassed,
            ledgerEventId: ledgerRecord.id,
            ledgerSequenceNumber: String(ledgerRecord.sequence_number),
            ledgerCurrentHash: ledgerRecord.current_hash,
            ledgerPrevHash: ledgerRecord.prev_hash,
          },
          data: executionResult.data,
        };
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        status: 'failed',
        module: 'unknown',
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: message },
        data: { error: message },
      };
    }
  }

  /**
   * Rejects a pending FreigabeItem.
   */
  async rejectApproval(
    approvalId: string,
    session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
      isMachineUser?: boolean;
      claims?: Record<string, unknown>;
    },
    rejectionNote?: string
  ): Promise<ModuleExecutionResponse> {
    // 1. MASCHINEN- / SERVICE-ACCOUNT CHECK
    if (this.isMachineSession(session) || Boolean(SERVICE_ROLE_ALLOWLIST[session.role])) {
      return {
        status: 'failed',
        module: 'system',
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: {
          rejection: 'MACHINE_USER_FORBIDDEN',
          error: 'Tokens von Service-/Maschinen-Accounts dürfen rejectApproval nie aufrufen (403).',
        },
        data: {
          error: 'Forbidden: Service/Machine user accounts are not permitted to reject changes.',
        },
      };
    }

    try {
      return await withTenantContext(this.pool, session, async (client) => {
        const itemResult = await client.query(
          `SELECT * FROM freigabe_items WHERE id = $1 FOR UPDATE`,
          [approvalId]
        );

        if (itemResult.rows.length === 0) {
          return {
            status: 'failed',
            module: 'unknown',
            tenant: session.tenantId,
            changes: null,
            approvals: null,
            audit: { error: 'FreigabeItem not found.' },
            data: { error: 'FreigabeItem not found or forbidden.' },
          };
        }

        const item = itemResult.rows[0];
        const proposal: PendingFreigabeItemData =
          typeof item.ai_proposal === 'string'
            ? JSON.parse(item.ai_proposal)
            : item.ai_proposal;

        // Rollen IMMER aus der Registry!
        const lookup = this.registry.getOperation(proposal.moduleId, proposal.operationId);
        const requiredRoles =
          lookup && lookup.operation.requiredRoles && lookup.operation.requiredRoles.length > 0
            ? lookup.operation.requiredRoles
            : ['admin'];

        if (!requiredRoles.includes(session.role)) {
          return {
            status: 'failed',
            module: proposal.moduleId,
            tenant: session.tenantId,
            changes: null,
            approvals: null,
            audit: { error: `Role '${session.role}' is not authorized to reject this item.` },
            data: { error: 'Forbidden' },
          };
        }

        await client.query(
          `UPDATE freigabe_items 
           SET status = 'REJECTED', reviewed_by = $1, reviewed_at = NOW(), rejection_note = $2 
           WHERE id = $3`,
          [session.userId, rejectionNote || 'Rejected by reviewer', approvalId]
        );

        // Audit rejection into ledger
        const ledgerRecord = await ledgerService.appendEventWithPayload(client, {
          tenantId: session.tenantId,
          eventType: `${proposal.moduleId.toUpperCase()}_APPROVAL_REJECTED`,
          actor: session.userId,
          payload: {
            approvalId,
            moduleId: proposal.moduleId,
            operationId: proposal.operationId,
            rejectionNote,
          },
        });

        return {
          status: 'skipped',
          module: proposal.moduleId,
          tenant: session.tenantId,
          changes: null,
          approvals: {
            approvalId,
            status: 'REJECTED',
            reviewedBy: session.userId,
            rejectionNote,
          },
          audit: {
            stage: 'rejected',
            ledgerEventId: ledgerRecord.id,
            ledgerCurrentHash: ledgerRecord.current_hash,
          },
          data: { message: 'FreigabeItem rejected.' },
        };
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        status: 'failed',
        module: 'unknown',
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: message },
        data: { error: message },
      };
    }
  }

  /**
   * Lists all pending FreigabeItems for the current tenant under RLS isolation.
   */
  async listPendingApprovals(
    session: Pick<AuthenticatedSession, 'tenantId' | 'userId' | 'role'> & {
      isMachineUser?: boolean;
    }
  ): Promise<ModuleExecutionResponse> {
    try {
      return await withTenantContext(this.pool, session, async (client) => {
        const result = await client.query(
          `SELECT id, tenant_id, title, category, confidence, status, ai_proposal, expires_at, created_at, reviewed_by, reviewed_at, rejection_note
           FROM freigabe_items
           WHERE status = 'PENDING'
           ORDER BY created_at DESC`
        );

        const items = result.rows.map((row) => ({
          ...row,
          proposal: typeof row.ai_proposal === 'string' ? JSON.parse(row.ai_proposal) : row.ai_proposal,
        }));

        return {
          status: 'ok',
          module: 'system',
          tenant: session.tenantId,
          changes: null,
          approvals: items,
          audit: {
            count: items.length,
          },
          data: items,
        };
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        status: 'failed',
        module: 'system',
        tenant: session.tenantId,
        changes: null,
        approvals: null,
        audit: { error: message },
        data: { error: message },
      };
    }
  }
}
