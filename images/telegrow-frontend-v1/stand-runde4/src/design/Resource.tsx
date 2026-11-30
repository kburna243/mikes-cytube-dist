import type { ReactNode } from "react";
import { AlertTriangle, Database, LoaderCircle, RefreshCw } from "lucide-react";
import type { ResourceState } from "@/api/useApiResource";
export function Resource<T>({
  resource,
  empty,
  children,
}: {
  resource: ResourceState<T>;
  empty?: (data: T) => boolean;
  children: (data: T) => ReactNode;
}) {
  if (resource.status === "loading")
    return (
      <div className="resource-state" role="status">
        <LoaderCircle className="loading-spin" size={24} />
        <h3>Daten werden geladen</h3>
        <p>Die Quelle wird gelesen. Einen Moment bitte.</p>
      </div>
    );
  if (resource.status === "error")
    return (
      <div className="resource-state" role="alert">
        <AlertTriangle size={24} />
        <h3>Daten nicht erreichbar</h3>
        <p>{resource.error?.message}</p>
        <button className="field-button secondary" onClick={resource.retry}>
          <RefreshCw size={16} /> Erneut versuchen
        </button>
      </div>
    );
  if (!resource.data || empty?.(resource.data))
    return (
      <div className="resource-state">
        <Database size={24} />
        <h3>Keine Daten vorhanden</h3>
        <p>Die Quelle enthält keine passenden Einträge.</p>
        <button className="field-button secondary" onClick={resource.retry}>
          <RefreshCw size={16} /> Erneut versuchen
        </button>
      </div>
    );
  return <>{children(resource.data)}</>;
}
