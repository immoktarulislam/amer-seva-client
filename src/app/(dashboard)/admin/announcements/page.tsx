"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label, Select } from "@/components/ui/label";
import { apiFetch } from "@/lib/api-client";
import type { AnnouncementItem } from "@/types";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    priority: "NORMAL",
    isPinned: false,
  });

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<AnnouncementItem[]>("/api/announcements");
      setItems(res.data);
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
      await apiFetch("/api/announcements", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success("Announcement published and employees notified");
      setOpen(false);
      setForm({ title: "", content: "", priority: "NORMAL", isPinned: false });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to publish");
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/announcements/${id}`, { method: "DELETE" });
    toast.success("Announcement deleted");
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Announcements</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Broadcast company-wide updates to all employee dashboards
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Announcement
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No announcements"
          description="Publish your first company announcement."
        />
      ) : (
        <div className="grid gap-4">
          {items.map((a) => (
            <Card key={a._id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CardTitle>{a.title}</CardTitle>
                    <Badge
                      variant={
                        a.priority === "URGENT"
                          ? "destructive"
                          : a.priority === "IMPORTANT"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {a.priority}
                    </Badge>
                    {a.isPinned && <Badge variant="default">Pinned</Badge>}
                  </div>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    Published {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(a._id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{a.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen} title="Publish Announcement">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1">
            <Label>Title *</Label>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Priority</Label>
            <Select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="NORMAL">NORMAL</option>
              <option value="IMPORTANT">IMPORTANT</option>
              <option value="URGENT">URGENT</option>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Message *</Label>
            <Textarea
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
            />
            Pin to top of dashboard
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
