"use client";

import { useEffect, useState } from "react";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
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

export default function PortalOvertimePage() {
  const currency = useCompanyCurrency();
  const money = (amount: number) => formatCurrency(amount, currency);
  const [items, setItems] = useState<OvertimeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<OvertimeRecord[]>("/api/overtime/my?limit=50")
      .then((res) => setItems(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Overtime History</h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Track calculated and approved overtime payouts
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No overtime records"
          description="Overtime appears automatically when you work beyond shift hours."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Calculated</TableHead>
                <TableHead>Approved</TableHead>
                <TableHead>Multiplier</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((ot) => (
                <TableRow key={ot._id}>
                  <TableCell className="font-mono text-xs">{ot.date}</TableCell>
                  <TableCell>{formatMinutes(ot.calculatedMinutes)}</TableCell>
                  <TableCell>{formatMinutes(ot.approvedMinutes)}</TableCell>
                  <TableCell>{ot.rateMultiplier}x</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
