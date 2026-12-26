"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label, Select } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api-client";
import type { LeaveRequestItem } from "@/types";

export default function PortalLeavesPage() {
  const [items, setItems] = useState<LeaveRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    leaveType: "CASUAL",
    startDate: "",
    endDate: "",
    isHalfDay: false,
    reason: "",
  });

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<LeaveRequestItem[]>("/api/leaves/my?limit=50");
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/api/leaves", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success("Leave request submitted");
      setOpen(false);
      setForm({
        leaveType: "CASUAL",
        startDate: "",
        endDate: "",
        isHalfDay: false,
        reason: "",
      });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    }
  }

  async function cancelLeave(id: string) {
    try {
      await apiFetch(`/api/leaves/${id}/cancel`, { method: "PATCH" });
      toast.success("Leave request cancelled");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Leave Requests</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Apply for time off and monitor approval status
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          Apply for Leave
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No leave requests"
          description="Submit a leave request whenever you need planned time off."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((l) => (
                <TableRow key={l._id}>
                  <TableCell>{l.leaveType}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {l.startDate} → {l.endDate}
                  </TableCell>
                  <TableCell>{l.totalDays}</TableCell>
                  <TableCell className="max-w-xs truncate text-xs">
                    {l.reason}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        l.status === "APPROVED"
                          ? "success"
                          : l.status === "REJECTED"
                          ? "destructive"
                          : l.status === "CANCELLED"
                          ? "secondary"
                          : "warning"
                      }
                    >
                      {l.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {l.status === "PENDING" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => cancelLeave(l._id)}
                      >
                        Cancel
                      </Button>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen} title="Request Leave">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Leave Type</Label>
            <Select
              value={form.leaveType}
              onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
            >
              <option value="CASUAL">CASUAL</option>
              <option value="SICK">SICK</option>
              <option value="ANNUAL">ANNUAL</option>
              <option value="UNPAID">UNPAID</option>
              <option value="OPTIONAL_HOLIDAY">OPTIONAL HOLIDAY</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Start Date *</Label>
              <Input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>End Date *</Label>
              <Input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isHalfDay}
              onChange={(e) =>
                setForm({ ...form, isHalfDay: e.target.checked })
              }
            />
            Half-day leave (0.5 day)
          </label>
          <div className="space-y-1">
            <Label>Reason *</Label>
            <Textarea
              required
              minLength={5}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
