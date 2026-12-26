"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

export default function AdminLeavesPage() {
  const [items, setItems] = useState<LeaveRequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<LeaveRequestItem[]>("/api/leaves?limit=50");
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function review(id: string, decision: "APPROVED" | "REJECTED") {
    try {
      await apiFetch(`/api/leaves/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ decision }),
      });
      toast.success(`Leave request ${decision.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to review leave");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Leave Management</h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Approve or reject employee leave requests (automatically updates attendance)
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No leave requests"
          description="Submitted employee leave requests will appear here."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((l) => {
                const emp =
                  typeof l.employeeId === "object" ? l.employeeId : null;
                return (
                  <TableRow key={l._id}>
                    <TableCell>
                      <p className="font-medium">{emp?.fullName ?? "Employee"}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {emp?.employeeCode}
                      </p>
                    </TableCell>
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
                            : "warning"
                        }
                      >
                        {l.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {l.status === "PENDING" ? (
                        <div className="inline-flex gap-1">
                          <Button
                            size="sm"
                            onClick={() => review(l._id, "APPROVED")}
                          >
                            <Check className="h-3.5 w-3.5 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => review(l._id, "REJECTED")}
                          >
                            <X className="h-3.5 w-3.5 mr-1" />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">
                          {l.status}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
