import { z } from "zod";
import { FieldType } from "@mockapi/types";

const FIELD_TYPES: FieldType[] = [
  "uuid", "string", "number", "boolean", "date",
  "email", "url", "phone", "fullName", "firstName",
  "lastName", "address", "city", "country", "zipCode", "enum",
];

const fieldDefinitionSchema = z.object({
  name: z
    .string()
    .min(1, "Field name is required")
    .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, "Field name must be a valid identifier"),
  type: z.enum(FIELD_TYPES as [FieldType, ...FieldType[]]),
  required: z.boolean().optional().default(true),
  min: z.number().optional(),
  max: z.number().optional(),
  past: z.boolean().optional(),
  future: z.boolean().optional(),
  values: z.array(z.string()).optional(),
  relationTo: z.string().optional(),
}).superRefine((field, ctx) => {
  if (field.type === "enum" && (!field.values || field.values.length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Field "${field.name}" is type "enum" but has no values defined`,
    });
  }
  if (field.type === "number" && field.min !== undefined && field.max !== undefined) {
    if (field.min > field.max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Field "${field.name}" has min > max`,
      });
    }
  }
  if (field.past && field.future) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Field "${field.name}" cannot be both past and future`,
    });
  }
});

const behaviorConfigSchema = z.object({
  latency: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
  }).optional(),
  errorRate: z.number().min(0).max(1).optional(),
  rateLimit: z.number().min(1).optional(),
});

const resourceDefinitionSchema = z.object({
  name: z
    .string()
    .min(1, "Resource name is required")
    .regex(/^[A-Z][a-zA-Z0-9]*$/, "Resource name must be PascalCase (e.g. User, BlogPost)"),
  fields: z
    .array(fieldDefinitionSchema)
    .min(1, "Resource must have at least one field")
    .superRefine((fields, ctx) => {
      const names = fields.map((f) => f.name);
      const duplicates = names.filter((n, i) => names.indexOf(n) !== i);
      if (duplicates.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate field names: ${[...new Set(duplicates)].join(", ")}`,
        });
      }
    }),
  behavior: behaviorConfigSchema.optional(),
});

export const projectSchemaValidator = z.object({
  resources: z
    .array(resourceDefinitionSchema)
    .min(1, "Schema must have at least one resource")
    .superRefine((resources, ctx) => {
      const names = resources.map((r) => r.name);
      const duplicates = names.filter((n, i) => names.indexOf(n) !== i);
      if (duplicates.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate resource names: ${[...new Set(duplicates)].join(", ")}`,
        });
      }
      // validate relationTo references exist
      const resourceSet = new Set(names);
      resources.forEach((resource) => {
        resource.fields.forEach((field) => {
          if (field.relationTo && !resourceSet.has(field.relationTo)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Field "${field.name}" in "${resource.name}" references unknown resource "${field.relationTo}"`,
            });
          }
        });
      });
    }),
});

export type ValidatedProjectSchema = z.infer<typeof projectSchemaValidator>;
