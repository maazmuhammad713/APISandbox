export type FieldType =
  | "uuid"
  | "string"
  | "number"
  | "boolean"
  | "date"
  | "email"
  | "url"
  | "phone"
  | "fullName"
  | "firstName"
  | "lastName"
  | "address"
  | "city"
  | "country"
  | "zipCode"
  | "enum";

export interface FieldDefinition {
  name: string;
  type: FieldType;
  required?: boolean;
  // number options
  min?: number;
  max?: number;
  // date options
  past?: boolean;
  future?: boolean;
  // enum options
  values?: string[];
  // relations
  relationTo?: string; // name of another resource in the same project
}

export interface BehaviorConfig {
  latency?: {
    min: number; // ms
    max: number; // ms
  };
  errorRate?: number;   // 0–1 (e.g. 0.05 = 5% of requests fail)
  rateLimit?: number;   // requests per minute
}

export interface ResourceDefinition {
  name: string;         // e.g. "User"
  fields: FieldDefinition[];
  behavior?: BehaviorConfig;
}

export interface ProjectSchema {
  resources: ResourceDefinition[];
}
