import { faker } from "@faker-js/faker";
import { ResourceDefinition, PaginationQuery, PaginatedResponse, ApiResponse } from "@mockapi/types";
import { NotFoundError } from "@mockapi/errors";
import { generateRecord, paginateRecords, GeneratedRecord } from "@mockapi/data-engine";
import { getStore, setStore, seedStore } from "./store";

function getIdField(resource: ResourceDefinition): string {
  return resource.fields.find((f) => f.type === "uuid")?.name ?? "id";
}

export function handleList(
  projectId: string,
  resource: ResourceDefinition,
  query: PaginationQuery
): PaginatedResponse<GeneratedRecord> {
  seedStore(projectId, resource.name, generateRecords(resource, 20));
  const records = getStore(projectId, resource.name);
  const { data, total, page, limit, totalPages } = paginateRecords(records, query);

  return {
    success: true,
    data,
    pagination: { page, limit, total, totalPages },
  };
}

export function handleGetById(
  projectId: string,
  resource: ResourceDefinition,
  id: string
): ApiResponse<GeneratedRecord> {
  seedStore(projectId, resource.name, generateRecords(resource, 20));
  const idField = getIdField(resource);
  const records = getStore(projectId, resource.name);
  const record = records.find((r) => r[idField] === id);

  if (!record) throw new NotFoundError(resource.name, id);

  return { success: true, data: record };
}

export function handleCreate(
  projectId: string,
  resource: ResourceDefinition,
  body: GeneratedRecord
): ApiResponse<GeneratedRecord> {
  const idField = getIdField(resource);
  const newRecord: GeneratedRecord = {
    ...generateRecord(resource),
    ...body,
    [idField]: faker.string.uuid(),
  };

  const records = getStore(projectId, resource.name);
  setStore(projectId, resource.name, [...records, newRecord]);

  return { success: true, data: newRecord, message: `${resource.name} created` };
}

export function handleUpdate(
  projectId: string,
  resource: ResourceDefinition,
  id: string,
  body: GeneratedRecord
): ApiResponse<GeneratedRecord> {
  seedStore(projectId, resource.name, generateRecords(resource, 20));
  const idField = getIdField(resource);
  const records = getStore(projectId, resource.name);
  const index = records.findIndex((r) => r[idField] === id);

  if (index === -1) throw new NotFoundError(resource.name, id);

  const updated = { ...records[index], ...body, [idField]: id };
  records[index] = updated;
  setStore(projectId, resource.name, records);

  return { success: true, data: updated, message: `${resource.name} updated` };
}

export function handleDelete(
  projectId: string,
  resource: ResourceDefinition,
  id: string
): ApiResponse<null> {
  seedStore(projectId, resource.name, generateRecords(resource, 20));
  const idField = getIdField(resource);
  const records = getStore(projectId, resource.name);
  const index = records.findIndex((r) => r[idField] === id);

  if (index === -1) throw new NotFoundError(resource.name, id);

  records.splice(index, 1);
  setStore(projectId, resource.name, records);

  return { success: true, data: null, message: `${resource.name} deleted` };
}

function generateRecords(resource: ResourceDefinition, count: number): GeneratedRecord[] {
  return Array.from({ length: count }, () => generateRecord(resource));
}
