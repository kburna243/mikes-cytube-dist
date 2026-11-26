import { assertOperationSchema } from './validation.js';
import { ModuleDefinition, OperationDefinition } from './types.js';

export class ModuleRegistry {
  private modules = new Map<string, ModuleDefinition>();

  /**
   * Registers a module in the decentralized registry.
   * Self-registration pattern: modules call this upon being loaded.
   */
  register(module: ModuleDefinition): void {
    for (const op of module.operations) {
      if (op.kind === 'change' && typeof op.plan !== 'function') {
        throw new Error(
          `MODULE_CONTRACT_ERROR: Change operation "${op.id}" in module "${module.id}" must define a "plan" function (fail-closed).`
        );
      }
      try {
        assertOperationSchema(op);
      } catch (error) {
        throw new Error(
          `MODULE_CONTRACT_ERROR: Module "${module.id}", operation "${op.id}": ${error instanceof Error ? error.message.replace(/^MODULE_CONTRACT_ERROR:\s*/, '') : 'invalid schema'}`
        );
      }
    }
    if (this.modules.has(module.id)) {
      // Allow idempotent re-registration or update
      this.modules.set(module.id, module);
      return;
    }
    this.modules.set(module.id, module);
  }

  /**
   * Removes a registered module.
   */
  unregister(moduleId: string): boolean {
    return this.modules.delete(moduleId);
  }

  /**
   * Retrieves a module by its identifier.
   */
  get(moduleId: string): ModuleDefinition | undefined {
    return this.modules.get(moduleId);
  }

  /**
   * Returns all currently registered modules.
   */
  getAll(): ModuleDefinition[] {
    return Array.from(this.modules.values());
  }

  /**
   * Finds a specific operation within a registered module.
   */
  getOperation(
    moduleId: string,
    operationId: string
  ): { module: ModuleDefinition; operation: OperationDefinition } | undefined {
    const mod = this.modules.get(moduleId);
    if (!mod) return undefined;

    const op = mod.operations.find((o) => o.id === operationId);
    if (!op) return undefined;

    return { module: mod, operation: op };
  }

  /**
   * Clears all registered modules (used for isolation between test runs).
   */
  clear(): void {
    this.modules.clear();
  }
}

// Global decentralized module registry instance
export const moduleRegistry = new ModuleRegistry();

/**
 * Convenience export for decentralized self-registration:
 * Modules call registerModule(mod) directly upon definition.
 */
export function registerModule(module: ModuleDefinition): void {
  moduleRegistry.register(module);
}

export function unregisterModule(moduleId: string): boolean {
  return moduleRegistry.unregister(moduleId);
}

export function getModule(moduleId: string): ModuleDefinition | undefined {
  return moduleRegistry.get(moduleId);
}

export function getAllModules(): ModuleDefinition[] {
  return moduleRegistry.getAll();
}
