"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuthStore } from "@/store/auth";
import { apiFetch } from "@/lib/api";
import { Plus, Loader2 } from "lucide-react";
import type { KeyedMutator } from "swr";

const STARTER_SCHEMA = {
  resources: [
    {
      name: "User",
      fields: [
        { name: "id", type: "uuid" },
        { name: "name", type: "fullName" },
        { name: "email", type: "email" },
        { name: "createdAt", type: "date", past: true },
      ],
    },
  ],
};

interface Props {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mutate: KeyedMutator<any>;
}

export function CreateProjectDialog({ mutate }: Props) {
  const token = useAuthStore((s) => s.token);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function handleCreate() {
    if (!name.trim()) { toast.error("Project name is required"); return; }
    setLoading(true);
    try {
      await apiFetch("/api/projects", {
        method: "POST",
        token: token!,
        body: JSON.stringify({ name: name.trim(), description: description.trim() || undefined, schema: STARTER_SCHEMA }),
      });
      toast.success("Project created!");
      mutate();
      setOpen(false);
      setName("");
      setDescription("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button className="gap-2"><Plus className="h-4 w-4" />New project</Button>
      } />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create project</DialogTitle>
          <DialogDescription>
            A starter schema with a User resource will be added automatically. You can edit it after.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input placeholder="My Blog API" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Description <span className="text-muted-foreground">(optional)</span></Label>
            <Input placeholder="What is this project for?" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
