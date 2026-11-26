import { ModuleDefinition } from './types.js';

/**
 * Defines and validates a Betriebsruhe OS module.
 * Ensures strict schema adherence and returns the typed module definition.
 */
export function defineModule<T extends ModuleDefinition>(definition: T): T {
  if (!definition.id || typeof definition.id !== 'string') {
    throw new Error('MODULE_CONTRACT_ERROR: Module definition requires a valid string "id".');
  }

  if (!definition.version || typeof definition.version !== 'string') {
    throw new Error(`MODULE_CONTRACT_ERROR: Module "${definition.id}" requires a valid string "version".`);
  }

  if (!Array.isArray(definition.operations)) {
    throw new Error(`MODULE_CONTRACT_ERROR: Module "${definition.id}" must define an array of "operations".`);
  }

  const operationIds = new Set<string>();
  for (const op of definition.operations) {
    if (!op.id || typeof op.id !== 'string') {
      throw new Error(`MODULE_CONTRACT_ERROR: Module "${definition.id}" has an operation without a valid "id".`);
    }

    if (operationIds.has(op.id)) {
      throw new Error(`MODULE_CONTRACT_ERROR: Duplicate operation id "${op.id}" in module "${definition.id}".`);
    }
    operationIds.add(op.id);

    if (op.kind !== 'read' && op.kind !== 'change') {
      throw new Error(
        `MODULE_CONTRACT_ERROR: Operation "${op.id}" in module "${definition.id}" must have kind "read" or "change".`
      );
    }

    if (typeof op.handler !== 'function') {
      throw new Error(
        `MODULE_CONTRACT_ERROR: Operation "${op.id}" in module "${definition.id}" must define an executable handler function.`
      );
    }

    if (op.kind === 'change' && typeof op.plan !== 'function') {
      throw new Error(
        `MODULE_CONTRACT_ERROR: Change operation "${op.id}" in module "${definition.id}" must define a read-only "plan" function (fail-closed).`
      );
    }
  }

  return definition;
}
