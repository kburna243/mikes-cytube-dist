import Ajv, { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import { OperationDefinition, OperationSchema } from './types.js';

export class OperationInputValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OperationInputValidationError';
  }
}

const ajv = new Ajv({
  allErrors: true,
  strict: true,
  coerceTypes: false,
  useDefaults: false,
  removeAdditional: false,
});
addFormats(ajv);

const validators = new WeakMap<object, { signature: string; validate: ValidateFunction }>();
const unsupportedSchemas = new WeakMap<object, { signature: string; detail: string }>();

/**
 * Registration gate (fail-closed): the schema must exist, be a plain object with
 * top-level type 'object', and compile with the shared Ajv instance (fills the cache).
 */
export function assertOperationSchema(operation: OperationDefinition): void {
  const schema = operation.schema as unknown;
  if (!schema || typeof schema !== 'object' || Array.isArray(schema) || (schema as { type?: unknown }).type !== 'object') {
    throw new OperationInputValidationError(
      `MODULE_CONTRACT_ERROR: Operation '${operation.id}' must define an input schema with top-level type 'object'.`
    );
  }
  getValidator(operation);
}

/** Validate input against the operation's JSON Schema without coercion or mutation. */
export function validateOperationInput(operation: OperationDefinition, input: unknown): void {
  const validate = getValidator(operation);
  if (!validate(input)) {
    const details = (validate.errors ?? []).map((error) => {
      const path = `input${error.instancePath.replace(/\/([^/]+)/g, (_match, part: string) => `.${part.replace(/~1/g, '/').replace(/~0/g, '~')}`)}`;
      if (error.keyword === 'required') return `${path}.${String(error.params.missingProperty)} is required`;
      if (error.keyword === 'additionalProperties') return `${path}.${String(error.params.additionalProperty)} is not allowed`;
      return `${path} ${error.message ?? 'is invalid'}`;
    }).join('; ');
    throw new OperationInputValidationError(`Invalid input for operation '${operation.id}': ${details}`);
  }
}

function getValidator(operation: OperationDefinition): ValidateFunction {
  const schema = operation.schema;
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) {
    throw new OperationInputValidationError(
      `MODULE_CONTRACT_ERROR: Operation '${operation.id}' has no input schema; execution is disabled.`
    );
  }

  let signature: string;
  try {
    signature = JSON.stringify(schema);
    if (signature === undefined) throw new Error('schema is not JSON serializable');
  } catch (error) {
    throw new OperationInputValidationError(`MODULE_CONTRACT_ERROR: Operation '${operation.id}' has an invalid or unsupported input schema; execution is disabled (${error instanceof Error ? error.message : 'invalid schema'}).`);
  }
  let cached = validators.get(schema);
  let validate = cached?.signature === signature ? cached.validate : undefined;
  if (!validate) {
    const unsupported = unsupportedSchemas.get(schema);
    if (unsupported?.signature === signature) {
      throw new OperationInputValidationError(
        `MODULE_CONTRACT_ERROR: Operation '${operation.id}' has an invalid or unsupported input schema; execution is disabled (${unsupported.detail}).`
      );
    }
    try {
      validate = ajv.compile(closeObjectSchemas(schema));
      validators.set(schema, { signature, validate });
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'invalid schema';
      unsupportedSchemas.set(schema, { signature, detail });
      throw new OperationInputValidationError(
        `MODULE_CONTRACT_ERROR: Operation '${operation.id}' has an invalid or unsupported input schema; execution is disabled (${detail}).`
      );
    }
  }

  return validate;
}

/**
 * Operation inputs are closed at every structured object boundary. A schema may
 * opt into an open payload explicitly with additionalProperties: true.
 */
function closeObjectSchemas(schema: OperationSchema): OperationSchema {
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(visit);
    if (!value || typeof value !== 'object') return value;

    const current = value as Record<string, unknown>;
    const normalized: Record<string, unknown> = { ...current };
    const objectType = normalized.type === 'object' || (Array.isArray(normalized.type) && normalized.type.includes('object'));
    if ((objectType || normalized.properties !== undefined) && normalized.additionalProperties === undefined) {
      normalized.additionalProperties = false;
    }

    for (const keyword of ['properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas'] as const) {
      const schemas = normalized[keyword];
      if (schemas && typeof schemas === 'object' && !Array.isArray(schemas)) {
        normalized[keyword] = Object.fromEntries(
          Object.entries(schemas as Record<string, unknown>).map(([key, child]) => [key, visit(child)])
        );
      }
    }
    for (const keyword of ['additionalProperties', 'unevaluatedProperties', 'propertyNames', 'contains', 'not', 'if', 'then', 'else'] as const) {
      const child = normalized[keyword];
      if (child && typeof child === 'object') normalized[keyword] = visit(child);
    }
    for (const keyword of ['items', 'prefixItems', 'allOf', 'anyOf', 'oneOf'] as const) {
      const child = normalized[keyword];
      if (child && typeof child === 'object') normalized[keyword] = visit(child);
    }
    return normalized;
  };

  return visit(schema) as OperationSchema;
}
