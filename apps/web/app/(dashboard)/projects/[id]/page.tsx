"use client";
import { use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { CopyButton } from "@/components/copy-button";
import { ApiExplorer } from "@/components/api-explorer";
import { useProject } from "@/hooks/useProjects";
import { useAuthStore } from "@/store/auth";
import { apiFetch } from "@/lib/api";
import { ArrowLeft, Trash2, Layers, Key } from "lucide-react";
import Link from "next/link";

const FIELD_TYPE_COLORS: Record<string, string> = {
  uuid:      "text-purple-500",
  string:    "text-blue-400",
  number:    "text-orange-400",
  boolean:   "text-green-400",
  date:      "text-cyan-400",
  email:     "text-pink-400",
  url:       "text-sky-400",
  fullName:  "text-yellow-400",
  firstName: "text-yellow-400",
  lastName:  "text-yellow-400",
  phone:     "text-teal-400",
  address:   "text-indigo-400",
  city:      "text-indigo-400",
  country:   "text-indigo-400",
  zipCode:   "text-indigo-400",
  enum:      "text-rose-400",
};

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const { data, isLoading } = useProject(id);
  const project = data?.data;

  async function handleDelete() {
    if (!confirm(`Delete "${project?.name}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/projects/${id}`, { method: "DELETE", token: token! });
      toast.success("Project deleted");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-24">
        <p className="text-muted-foreground">Project not found.</p>
        <Link href="/dashboard"><Button variant="link">Back to dashboard</Button></Link>
      </div>
    );
  }

  const maskedKey = `${project.apiKey.slice(0, 10)}${"•".repeat(20)}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{project.name}</h1>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                project.status === "active"
                  ? "bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/20"
                  : "bg-muted text-muted-foreground border-border"
              }`}>{project.status}</span>
            </div>
            {project.description && (
              <p className="text-sm text-muted-foreground mt-0.5">{project.description}</p>
            )}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleDelete}
          className="text-destructive border-destructive/30 hover:bg-destructive/10 gap-2">
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>

      {/* API Key */}
      <Card>
        <CardContent className="py-4 flex items-center gap-3">
          <Key className="h-4 w-4 text-muted-foreground shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-muted-foreground mb-0.5">API Key</p>
            <code className="text-xs font-mono truncate block">{maskedKey}</code>
          </div>
          <CopyButton value={project.apiKey} />
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="schema">
        <TabsList className="grid grid-cols-2 w-64">
          <TabsTrigger value="schema" className="text-xs">Schema</TabsTrigger>
          <TabsTrigger value="explorer" className="text-xs">API Explorer</TabsTrigger>
        </TabsList>

        {/* Schema tab */}
        <TabsContent value="schema" className="mt-4">
          <div className="space-y-4">
            {project.projectSchema.resources.map((resource) => (
              <Card key={resource.name}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-base">{resource.name}</CardTitle>
                    <Badge variant="secondary" className="text-[10px]">
                      {resource.fields.length} fields
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-muted/30 border border-border/40 overflow-hidden">
                    <div className="grid grid-cols-3 px-4 py-2 border-b border-border/40 bg-muted/40">
                      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Name</span>
                      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Type</span>
                      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Options</span>
                    </div>
                    {resource.fields.map((field, i) => (
                      <div key={field.name}>
                        {i > 0 && <Separator />}
                        <div className="grid grid-cols-3 px-4 py-2.5 items-center">
                          <span className="text-xs font-mono">{field.name}</span>
                          <span className={`text-xs font-mono font-medium ${FIELD_TYPE_COLORS[field.type] ?? "text-muted-foreground"}`}>
                            {field.type}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {field.min !== undefined && field.max !== undefined && `${field.min}–${field.max}`}
                            {field.values?.length ? field.values.join(", ") : ""}
                            {field.required === false ? "optional" : ""}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Endpoint reference */}
                  <div className="mt-4 space-y-1.5">
                    {[
                      { method: "GET",    path: `/api/mock/${resource.name}`,     desc: "List (paginated)" },
                      { method: "GET",    path: `/api/mock/${resource.name}/{id}`, desc: "Get by ID" },
                      { method: "POST",   path: `/api/mock/${resource.name}`,     desc: "Create" },
                      { method: "PATCH",  path: `/api/mock/${resource.name}/{id}`, desc: "Update" },
                      { method: "DELETE", path: `/api/mock/${resource.name}/{id}`, desc: "Delete" },
                    ].map(({ method, path, desc }) => (
                      <div key={`${method}-${path}`} className="flex items-center gap-3 text-xs">
                        <span className={`text-[10px] font-mono font-bold w-12 ${
                          method === "GET" ? "text-blue-400" :
                          method === "POST" ? "text-green-400" :
                          method === "PATCH" ? "text-yellow-400" : "text-red-400"
                        }`}>{method}</span>
                        <code className="font-mono text-muted-foreground flex-1">{path}</code>
                        <span className="text-muted-foreground/60">{desc}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Explorer tab */}
        <TabsContent value="explorer" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Try your API</CardTitle>
            </CardHeader>
            <CardContent>
              <ApiExplorer project={project} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
