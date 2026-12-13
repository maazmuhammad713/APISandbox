import { GeneratedRecord } from "@mockapi/data-engine";
import { ResourceDefinition } from "@mockapi/types";

// in-memory store per project+resource
// key: `projectId:ResourceName:fields` — editing the fields starts a fresh set of records
const store = new Map<string, GeneratedRecord[]>();

export function storeKey(projectId: string, resource: ResourceDefinition): string {
  return `${projectId}:${resource.name}:${JSON.stringify(resource.fields)}`;
}

export function getStore(projectId: string, resource: ResourceDefinition): GeneratedRecord[] {
  return store.get(storeKey(projectId, resource)) ?? [];
}

export function setStore(
  projectId: string,
  resource: ResourceDefinition,
  records: GeneratedRecord[]
): void {
  store.set(storeKey(projectId, resource), records);
}

export function seedStore(
  projectId: string,
  resource: ResourceDefinition,
  records: GeneratedRecord[]
): void {
  if (!store.has(storeKey(projectId, resource))) {
    setStore(projectId, resource, records);
  }
}

export function clearStore(projectId: string, resource: ResourceDefinition): void {
  store.delete(storeKey(projectId, resource));
}
