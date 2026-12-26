"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label, Select } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HolidayAttendanceCalendar } from "@/components/widgets/holiday-calendar";
import { apiFetch } from "@/lib/api-client";
import type { HolidayItem } from "@/types";

export default function AdminHolidaysPage() {
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    date: "",
    type: "COMPANY",
    isPaid: true,
    description: "",
  });

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<HolidayItem[]>("/api/holidays");
      setHolidays(res.data);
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
      await apiFetch("/api/holidays", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success("Holiday added");
      setOpen(false);
      setForm({ name: "", date: "", type: "COMPANY", isPaid: true, description: "" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add holiday");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/holidays/${id}`, { method: "DELETE" });
      toast.success("Holiday deleted");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Holiday Management</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Configure National, Company, and Optional holidays integrated with payroll
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          Add Holiday
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <HolidayAttendanceCalendar holidays={holidays} />

          {holidays.length === 0 ? (
            <EmptyState
              title="No holidays configured"
              description="Add company or national holidays to populate the calendar."
            />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Holiday</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holidays.map((h) => (
                    <TableRow key={h._id}>
                      <TableCell>
                        <p className="font-medium">{h.name}</p>
                        {h.description && (
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">
                            {h.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{h.date}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{h.type}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(h._id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen} title="Add Holiday">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1">
            <Label>Holiday Name *</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Date *</Label>
              <Input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Type</Label>
              <Select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="NATIONAL">NATIONAL</option>
                <option value="COMPANY">COMPANY</option>
                <option value="OPTIONAL">OPTIONAL</option>
              </Select>
            </div>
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
            <Button type="submit">Add Holiday</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
