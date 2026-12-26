"use client";

import { useEffect, useState } from "react";
import { Building2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api-client";
import type { Department } from "@/types";

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", description: "" });

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<Department[]>("/api/departments");
      setDepartments(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/api/departments", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success("Department created");
      setOpen(false);
      setForm({ name: "", code: "", description: "" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/departments/${id}`, { method: "DELETE" });
      toast.success("Department deleted");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete department");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Departments</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Organize teams and monitor department headcounts
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Department
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : departments.length === 0 ? (
        <EmptyState
          title="No departments yet"
          description="Create your first department to assign employees."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept._id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-2 text-[#0F294A] dark:text-blue-300">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle>{dept.name}</CardTitle>
                    <Badge variant="outline" className="mt-1">
                      {dept.code}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(dept._id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  {dept.description || "No description"}
                </p>
                <p className="text-sm font-semibold mt-3">
                  {dept.employeeCount ?? 0} Active Employees
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen} title="Create Department">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1">
            <Label>Name *</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Code *</Label>
            <Input
              required
              placeholder="e.g. ENG"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
