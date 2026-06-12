import { GeneratedRecord } from "@mockapi/data-engine";

// in-memory store per project+resource
// key: `projectId:ResourceName`
const store = new Map<string, GeneratedRecord[]>();

export function storeKey(projectId: string, resourceName: string): string {
  return `${projectId}:${resourceName}`;
}

export function getStore(projectId: string, resourceName: string): GeneratedRecord[] {
  return store.get(storeKey(projectId, resourceName)) ?? [];
}

export function setStore(
  projectId: string,
  resourceName: string,
  records: GeneratedRecord[]
): void {
  store.set(storeKey(projectId, resourceName), records);
}

export function seedStore(
  projectId: string,
  resourceName: string,
  records: GeneratedRecord[]
): void {
  if (!store.has(storeKey(projectId, resourceName))) {
    setStore(projectId, resourceName, records);
  }
}

export function clearStore(projectId: string, resourceName: string): void {
  store.delete(storeKey(projectId, resourceName));
}
