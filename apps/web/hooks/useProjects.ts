"use client";
import useSWR from "swr";
import { useAuthStore } from "@/store/auth";
import { apiFetch } from "@/lib/api";

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: "active" | "paused" | "archived";
  apiKey: string;
  baseUrl: string;
  projectSchema: { resources: Resource[] };
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  name: string;
  fields: Field[];
  behavior?: {
    latency?: { min: number; max: number };
    errorRate?: number;
    rateLimit?: number;
  };
}

export interface Field {
  name: string;
  type: string;
  required?: boolean;
  min?: number;
  max?: number;
  values?: string[];
  relationTo?: string;
}

export function useProjects() {
  const token = useAuthStore((s) => s.token);
  return useSWR<{ success: boolean; data: Project[] }>(
    token ? ["/api/projects", token] : null,
    ([url, t]: [string, string]) => apiFetch(url, { token: t })
  );
}

export function useProject(id: string | null) {
  const token = useAuthStore((s) => s.token);
  return useSWR<{ success: boolean; data: Project }>(
    token && id ? [`/api/projects/${id}`, token] : null,
    ([url, t]: [string, string]) => apiFetch(url, { token: t })
  );
}
