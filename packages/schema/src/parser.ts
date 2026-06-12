import { ProjectSchema, ResourceDefinition } from "@mockapi/types";
import { InvalidSchemaError } from "@mockapi/errors";
import { projectSchemaValidator } from "./validator";

export function parseSchema(raw: unknown): ProjectSchema {
  const result = projectSchemaValidator.safeParse(raw);

  if (!result.success) {
    const issues = result.error.issues.map((i) => i.message);
    throw new InvalidSchemaError("Schema validation failed", issues);
  }

  return result.data as ProjectSchema;
}

export function getResource(
  schema: ProjectSchema,
  resourceName: string
): ResourceDefinition {
  const resource = schema.resources.find(
    (r) => r.name.toLowerCase() === resourceName.toLowerCase()
  );

  if (!resource) {
    throw new InvalidSchemaError(
      `Resource "${resourceName}" not found in schema`,
      { available: schema.resources.map((r) => r.name) }
    );
  }

  return resource;
}

export function getResourceNames(schema: ProjectSchema): string[] {
  return schema.resources.map((r) => r.name);
}
