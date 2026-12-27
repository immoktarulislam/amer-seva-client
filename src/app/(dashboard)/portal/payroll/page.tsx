"use client";

import { useEffect, useState } from "react";
import { Download, Lock } from "lucide-react";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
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
import { formatCurrency, MONTH_NAMES } from "@/lib/utils";
import type { PayrollRecord, SalaryStructure } from "@/types";

export default function PortalPayrollPage() {
  const currency = useCompanyCurrency();
  const money = (amount: number) => formatCurrency(amount, currency);
  const [structure, setStructure] = useState<SalaryStructure | null>(null);
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PayrollRecord | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<SalaryStructure | null>("/api/salary-structures/my"),
      apiFetch<PayrollRecord[]>("/api/payroll/my?limit=36"),
    ])
      .then(([salRes, payRes]) => {
        setStructure(salRes.data);
        setPayrolls(payRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            My Salary & Payslips
          </h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Private self-service view of your salary structure and downloadable PDF payslips
          </p>
        </div>
        <Badge variant="outline" className="w-fit inline-flex items-center gap-1">
          <Lock className="h-3 w-3" /> Private & Ownership Protected
        </Badge>
      </div>

      {structure && (
        <Card>
          <CardHeader>
            <CardTitle>Active Salary Structure</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4 text-sm">
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Basic Monthly Salary
              </p>
              <p className="text-lg font-bold mt-0.5">
                {money(structure.basicMonthlySalary)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Total Allowances
              </p>
              <p className="text-lg font-semibold text-emerald-600 mt-0.5">
                +
                {money(
                  structure.allowances.reduce((a, b) => a + b.amount, 0)
                )}
              </p>
            </div>
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Fixed Deductions
              </p>
              <p className="text-lg font-semibold text-red-600 mt-0.5">
                -
                {money(
                  structure.fixedDeductions.reduce((a, b) => a + b.amount, 0)
                )}
              </p>
            </div>
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Payout Account
              </p>
              <p className="font-medium mt-0.5">
                {structure.bankInfo?.bankName || "On file"}{" "}
                {structure.bankInfo?.accountNumberMasked
                  ? `(${structure.bankInfo.accountNumberMasked})`
                  : ""}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {payrolls.length === 0 ? (
        <EmptyState
          title="No payslips generated yet"
          description="Your monthly payslips will appear here once payroll is generated."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Gross Earnings</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net Salary</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Payslip</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrolls.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="font-medium">
                    {MONTH_NAMES[p.month - 1]} {p.year}
                  </TableCell>
                  <TableCell className="text-xs">
                    {p.calculationMethod === "PRESENT_DAY"
                      ? "Present-Day"
                      : "Late Deduction"}
                  </TableCell>
                  <TableCell>{money(p.earnings.grossEarnings)}</TableCell>
                  <TableCell className="text-red-600">
                    -{money(p.deductions.totalDeductions)}
                  </TableCell>
                  <TableCell className="font-bold">
                    {money(p.netSalary)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={p.paymentStatus === "PAID" ? "success" : "warning"}
                    >
                      {p.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelected(p)}
                      >
                        Breakdown
                      </Button>
                      <a
                        href={`/api/payroll/${p._id}/payslip`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Button size="sm">
                          <Download className="h-3.5 w-3.5 mr-1" />
                          PDF
                        </Button>
                      </a>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        title={
          selected
            ? `Salary Breakdown — ${MONTH_NAMES[selected.month - 1]} ${selected.year}`
            : ""
        }
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Payable Days</span>
              <span className="font-medium">
                {selected.attendanceSummary.payableDays} /{" "}
                {selected.salarySnapshot.salaryDivisor}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Attendance / Base Salary</span>
              <span>{money(selected.earnings.attendanceSalary)}</span>
            </div>
            <div className="flex justify-between">
              <span>Overtime ({selected.earnings.overtimeHours} hrs)</span>
              <span>{money(selected.earnings.overtimePay)}</span>
            </div>
            <div className="flex justify-between">
              <span>Allowances & Bonuses</span>
              <span>
                {money(
                  selected.earnings.allowancesTotal +
                    selected.earnings.bonusesTotal
                )}
              </span>
            </div>
            <div className="flex justify-between text-red-600">
              <span>Late Deductions ({selected.attendanceSummary.lateCount})</span>
              <span>-{money(selected.deductions.lateDeductions)}</span>
            </div>
            <div className="flex justify-between text-red-600">
              <span>Absence & Other Deductions</span>
              <span>
                -
                {money(
                  selected.deductions.absenceDeductions +
                    selected.deductions.fixedDeductions +
                    selected.deductions.otherDeductionsTotal
                )}
              </span>
            </div>
            <div className="border-t border-[hsl(var(--border))] pt-2 flex justify-between text-base font-bold">
              <span>Net Salary</span>
              <span>{money(selected.netSalary)}</span>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
