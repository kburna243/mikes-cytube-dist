import { PoolClient } from 'pg';

export type OperationKind = 'read' | 'change';

export type ExecutionStatus =
  | 'ok'
  | 'done'
  | 'skipped'
  | 'dry-run'
  | 'needs-approval'
  | 'failed'
  | 'stale';

export interface ModuleExecutionResponse<
  TData = unknown,
  TChanges = unknown,
  TApprovals = unknown,
  TAudit = unknown
> {
  status: ExecutionStatus;
  module: string;
  tenant: string;
  changes: TChanges;
  approvals: TApprovals;
  audit: TAudit;
  data: TData;
}

export interface InferenceChatInput {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  model?: string;
  temperature?: number;
  responseFormat?: { type: 'json_object' };
  dataClass?: DataClass;
  endpointUrl?: string;
  authEnvKey?: string;
  [key: string]: unknown;
}

export interface ContextInference {
  chat: (req: InferenceChatInput) => Promise<any>;
  /** Verfügbare Modelle (Cloud via OmniRoute, lokal aus der Konfiguration) */
  models: () => Promise<{ cloud: string[]; local: string[] }>;
}

export interface ContextModules {
  call: <TInput = unknown, TData = unknown>(
    moduleId: string,
    operationId: string,
    input: TInput
  ) => Promise<ModuleExecutionResponse<TData>>;
}

export interface ContextAuth {
  bearerToken?: string;
}

export interface ExecutionContext {
  tenantId: string;
  userId: string;
  role: string;
  dbClient?: PoolClient;
  dryRun?: boolean;
  approvalId?: string;
  inference?: ContextInference;
  modules?: ContextModules;
  auth?: ContextAuth;
  parentLedgerEventId?: string;
  isApproved?: boolean;
  [key: string]: unknown;
}

export interface OperationPlanResult<TChanges = unknown> {
  title?: string;
  category?: string;
  confidence?: number;
  changes: TChanges;
}

export interface OperationHandlerResult<TData = unknown, TChanges = unknown> {
  data: TData;
  changes?: TChanges;
  skipped?: boolean;
}

export interface OperationSchema {
  type?: string;
  properties?: Record<string, unknown>;
  required?: string[];
  description?: string;
  [key: string]: unknown;
}

export type DataClass = 'sensitive' | 'internal' | 'public';

export interface OperationDefinition<
  TInput = any,
  TData = any,
  TChanges = any
> {
  id: string;
  name?: string;
  description?: string;
  kind: OperationKind;
  dataClass: DataClass; // Pflichtfeld im Modulvertrag, kein Default
  schema?: OperationSchema;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  fourEyes?: boolean; // Default: true (createdBy !== approver)
  approval?: 'always' | 'agents'; // Default: 'always'
  plan?: (
    input: TInput,
    ctx: ExecutionContext
  ) => Promise<OperationPlanResult<TChanges>> | OperationPlanResult<TChanges>;
  handler: (
    input: TInput,
    ctx: ExecutionContext
  ) =>
    | Promise<OperationHandlerResult<TData, TChanges>>
    | OperationHandlerResult<TData, TChanges>;
  verify?: (
    result: OperationHandlerResult<TData, TChanges>,
    ctx: ExecutionContext
  ) => Promise<boolean> | boolean;
}

export interface ModuleDefinition {
  id: string;
  version: string;
  isAdapter?: boolean;
  dataClass?: DataClass;
  requires?: string[];
  permissions?: string[];
  events?: string[];
  operations: OperationDefinition<any, any, any>[];
}

export interface PendingFreigabeItemData {
  id: string;
  moduleId: string;
  operationId: string;
  input: unknown;
  changes: unknown;
  requiredRoles: string[];
  createdBy: string;
  isMachineUser?: boolean;
  createdAt: string;
  expiresAt: string;
}
