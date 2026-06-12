"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CopyButton } from "@/components/copy-button";
import type { Project, Resource } from "@/hooks/useProjects";
import { Play, Loader2 } from "lucide-react";

const METHODS = ["GET", "POST", "PATCH", "DELETE"] as const;
type Method = typeof METHODS[number];

const METHOD_COLORS: Record<Method, string> = {
  GET: "bg-blue-500/15 text-blue-500",
  POST: "bg-green-500/15 text-green-500",
  PATCH: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400",
  DELETE: "bg-red-500/15 text-red-500",
};

interface Props {
  project: Project;
}

export function ApiExplorer({ project }: Props) {
  const [resource, setResource] = useState<Resource>(project.projectSchema.resources[0]);
  const [method, setMethod] = useState<Method>("GET");
  const [withId, setWithId] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const endpointPath = `/api/mock/${resource.name}${withId ? "/{id}" : ""}`;
  const curlExample = `curl -X ${method} ${baseUrl}${endpointPath.replace("{id}", "1")} \\
  -H "x-api-key: ${project.apiKey}"${method === "POST" || method === "PATCH" ? ` \\
  -H "Content-Type: application/json" \\
  -d '{}'` : ""}`;

  async function runRequest() {
    setLoading(true);
    setResponse(null);
    const url = `${baseUrl}/api/mock/${resource.name}`;
    try {
      const res = await fetch(url, {
        method,
        headers: { "x-api-key": project.apiKey, "Content-Type": "application/json" },
        ...(method === "POST" || method === "PATCH" ? { body: "{}" } : {}),
      });
      setStatus(res.status);
      const json = await res.json();
      setResponse(JSON.stringify(json, null, 2));
    } catch (err) {
      setResponse(String(err));
      setStatus(0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={resource.name} onValueChange={(v) => setResource(project.projectSchema.resources.find((r) => r.name === v)!)}>
          <SelectTrigger className="w-36 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {project.projectSchema.resources.map((r) => (
              <SelectItem key={r.name} value={r.name} className="text-xs">{r.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-1">
          {METHODS.map((m) => (
            <button key={m} onClick={() => setMethod(m)}
              className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md border transition-all ${
                method === m ? METHOD_COLORS[m] + " border-current/30" : "border-border text-muted-foreground hover:text-foreground"
              }`}>
              {m}
            </button>
          ))}
        </div>

        <Button size="sm" onClick={runRequest} disabled={loading} className="gap-2 ml-auto">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          Run
        </Button>
      </div>

      {/* Endpoint preview */}
      <div className="rounded-lg bg-muted/50 border border-border/50 p-3 flex items-center gap-2">
        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${METHOD_COLORS[method]}`}>{method}</span>
        <code className="text-xs font-mono text-muted-foreground flex-1 truncate">{endpointPath}</code>
        <CopyButton value={`${baseUrl}${endpointPath}`} />
      </div>

      {/* cURL */}
      <div className="rounded-lg bg-card border border-border/50 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-border/40 bg-muted/20">
          <span className="text-[10px] text-muted-foreground font-mono">cURL</span>
          <CopyButton value={curlExample} />
        </div>
        <pre className="p-4 text-xs font-mono text-muted-foreground overflow-x-auto leading-relaxed">
          <code>{curlExample}</code>
        </pre>
      </div>

      {/* Response */}
      {(response !== null || loading) && (
        <div className="rounded-lg bg-card border border-border/50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border/40 bg-muted/20">
            <span className="text-[10px] text-muted-foreground font-mono">Response</span>
            {status !== null && (
              <Badge variant="outline" className={`text-[10px] ${status >= 200 && status < 300 ? "text-green-500 border-green-500/30" : "text-destructive border-destructive/30"}`}>
                {status}
              </Badge>
            )}
          </div>
          {loading ? (
            <div className="p-6 flex items-center justify-center">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <pre className="p-4 text-xs font-mono text-muted-foreground overflow-x-auto leading-relaxed max-h-96">
              <code>{response}</code>
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
