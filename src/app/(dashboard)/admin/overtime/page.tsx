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
import { useCompanyCurrency } from "@/hooks/use-company-currency";
import { formatCurrency, formatMinutes } from "@/lib/utils";
import type { OvertimeRecord } from "@/types";

export default function AdminOvertimePage() {
  const currency = useCompanyCurrency();
  const money = (amount: number) => formatCurrency(amount, currency);
  const [items, setItems] = useState<OvertimeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<OvertimeRecord[]>("/api/overtime?limit=50");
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
      await apiFetch(`/api/overtime/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ decision }),
      });
      toast.success(`Overtime ${decision.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to review");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Overtime Approvals</h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Review calculated overtime hours and approve payouts for payroll
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No overtime records"
          description="Overtime is automatically generated when employees work past shift hours."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Calculated</TableHead>
                <TableHead>Approved</TableHead>
                <TableHead>Rate & Mult</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((ot) => {
                const emp =
                  typeof ot.employeeId === "object" ? ot.employeeId : null;
                return (
                  <TableRow key={ot._id}>
                    <TableCell>
                      <p className="font-medium">{emp?.fullName ?? "Employee"}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {emp?.employeeCode}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{ot.date}</TableCell>
                    <TableCell>{formatMinutes(ot.calculatedMinutes)}</TableCell>
                    <TableCell>{formatMinutes(ot.approvedMinutes)}</TableCell>
                    <TableCell className="text-xs">
                      {money(ot.hourlyRateSnapshot)} × {ot.rateMultiplier}x
                    </TableCell>
                    <TableCell className="font-semibold">
                      {money(ot.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          ot.status === "APPROVED"
                            ? "success"
                            : ot.status === "REJECTED"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {ot.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {ot.status === "PENDING" ? (
                        <div className="inline-flex gap-1">
                          <Button
                            size="sm"
                            onClick={() => review(ot._id, "APPROVED")}
                          >
                            <Check className="h-3.5 w-3.5 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => review(ot._id, "REJECTED")}
                          >
                            <X className="h-3.5 w-3.5 mr-1" />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">
                          Reviewed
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
