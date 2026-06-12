import { faker } from "@faker-js/faker";
import { ResourceDefinition, ProjectSchema, PaginationQuery } from "@mockapi/types";
import { generateFieldValue } from "./generators";

export type GeneratedRecord = Record<string, unknown>;

export function generateRecord(resource: ResourceDefinition): GeneratedRecord {
  const record: GeneratedRecord = {};

  for (const field of resource.fields) {
    record[field.name] = generateFieldValue(field);
  }

  return record;
}

export function generateRecords(
  resource: ResourceDefinition,
  count: number
): GeneratedRecord[] {
  return Array.from({ length: count }, () => generateRecord(resource));
}

export function generateCorrelatedDataset(
  schema: ProjectSchema,
  countPerResource = 20
): Record<string, GeneratedRecord[]> {
  const dataset: Record<string, GeneratedRecord[]> = {};

  // first pass — generate all records
  for (const resource of schema.resources) {
    dataset[resource.name] = generateRecords(resource, countPerResource);
  }

  // second pass — fix relation fields to point to real IDs
  for (const resource of schema.resources) {
    const relationFields = resource.fields.filter((f) => f.relationTo);

    if (relationFields.length === 0) continue;

    for (const record of dataset[resource.name]) {
      for (const field of relationFields) {
        const relatedResource = field.relationTo!;
        const relatedRecords = dataset[relatedResource];

        if (relatedRecords && relatedRecords.length > 0) {
          const relatedRecord = faker.helpers.arrayElement(relatedRecords);
          // use the first uuid field of the related resource as the foreign key
          const idField = schema.resources
            .find((r) => r.name === relatedResource)
            ?.fields.find((f) => f.type === "uuid");

          record[field.name] = idField
            ? relatedRecord[idField.name]
            : relatedRecord;
        }
      }
    }
  }

  return dataset;
}

export function paginateRecords<T>(
  records: T[],
  query: PaginationQuery
): { data: T[]; total: number; page: number; limit: number; totalPages: number } {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 10));

  let sorted = [...records];

  if (query.sortBy) {
    sorted.sort((a, b) => {
      const aVal = String((a as GeneratedRecord)[query.sortBy!] ?? "");
      const bVal = String((b as GeneratedRecord)[query.sortBy!] ?? "");
      const order = query.sortOrder === "desc" ? -1 : 1;
      if (aVal < bVal) return -1 * order;
      if (aVal > bVal) return 1 * order;
      return 0;
    });
  }

  const total = sorted.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = sorted.slice(start, start + limit);

  return { data, total, page, limit, totalPages };
}
