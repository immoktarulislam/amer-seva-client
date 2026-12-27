"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, DollarSign, Download, Play } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { apiFetch } from "@/lib/api-client";
import { useCompanyCurrency } from "@/hooks/use-company-currency";
import { formatCurrency, MONTH_NAMES } from "@/lib/utils";
import type { PayrollMethod, PayrollRecord } from "@/types";

export default function AdminPayrollPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [method, setMethod] = useState<PayrollMethod>("PRESENT_DAY");
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [selected, setSelected] = useState<PayrollRecord | null>(null);
  const [bonusTitle, setBonusTitle] = useState("Performance Bonus");
  const [bonusAmount, setBonusAmount] = useState(0);
  const [deductionTitle, setDeductionTitle] = useState("Loan / Advance");
  const [deductionAmount, setDeductionAmount] = useState(0);

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<PayrollRecord[]>(
        `/api/payroll?month=${month}&year=${year}&limit=100`
      );
      setPayrolls(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year]);

  async function handleGenerate() {
    setGenerating(true);
    try {
      await apiFetch("/api/payroll/generate", {
        method: "POST",
        body: JSON.stringify({ month, year, calculationMethod: method }),
      });
      toast.success(
        `Payroll generated for ${MONTH_NAMES[month - 1]} ${year} (${method})`
      );
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  async function approve(id: string) {
    try {
      await apiFetch(`/api/payroll/${id}/approve`, { method: "PATCH" });
      toast.success("Payroll approved");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed");
    }
  }

  async function markPaid(id: string) {
    try {
      await apiFetch(`/api/payroll/${id}/pay`, {
        method: "PATCH",
        body: JSON.stringify({ paymentReference: `PAY-${year}${month}-${id.slice(-4)}` }),
      });
      toast.success("Payroll marked as Paid");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment update failed");
    }
  }

  async function saveAdjustments(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    try {
      await apiFetch(`/api/payroll/${selected._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          bonuses:
            bonusAmount > 0 ? [{ title: bonusTitle, amount: Number(bonusAmount) }] : [],
          otherDeductions:
            deductionAmount > 0
              ? [{ title: deductionTitle, amount: Number(deductionAmount) }]
              : [],
        }),
      });
      toast.success("Payroll adjustments recalculated on server");
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Adjustment failed");
    }
  }

  const totalNet = payrolls.reduce((sum, p) => sum + p.netSalary, 0);
  const currency = useCompanyCurrency();
  const money = (amount: number) => formatCurrency(amount, currency);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Payroll Management</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Generate, adjust, approve, and disburse monthly employee salaries
          </p>
        </div>
        <div className="rounded-lg bg-[#0F294A] text-white px-4 py-2 text-sm font-semibold">
          Total Net Payroll: {money(totalNet)}
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Monthly Payroll</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-4 items-end">
          <div className="space-y-1">
            <Label>Month</Label>
            <Select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTH_NAMES.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Year</Label>
            <Input
              type="number"
              min="2020"
              max="2100"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <Label>Calculation Method</Label>
            <Select
              value={method}
              onChange={(e) => setMethod(e.target.value as PayrollMethod)}
            >
              <option value="PRESENT_DAY">
                Method 1: Present-Day Based Salary
              </option>
              <option value="LATE_DEDUCTION">
                Method 2: Late Deduction Based Salary
              </option>
            </Select>
          </div>
          <Button onClick={handleGenerate} disabled={generating}>
            <Play className="h-4 w-4 mr-1.5" />
            {generating ? "Calculating..." : "Generate Payroll"}
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : payrolls.length === 0 ? (
        <EmptyState
          title="No payroll generated for this period"
          description="Select a calculation method above and click Generate Payroll."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Payable / Lates</TableHead>
                <TableHead>Gross</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net Salary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrolls.map((p) => {
                const emp =
                  typeof p.employeeId === "object" ? p.employeeId : null;
                return (
                  <TableRow key={p._id}>
                    <TableCell>
                      <p className="font-medium">{emp?.fullName ?? "Employee"}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {emp?.employeeCode}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs">
                      {p.calculationMethod === "PRESENT_DAY"
                        ? "Present-Day"
                        : "Late Deduction"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {p.attendanceSummary.payableDays}d /{" "}
                      {p.attendanceSummary.lateCount} lates
                    </TableCell>
                    <TableCell>{money(p.earnings.grossEarnings)}</TableCell>
                    <TableCell className="text-red-600">
                      -{money(p.deductions.totalDeductions)}
                    </TableCell>
                    <TableCell className="font-bold">
                      {money(p.netSalary)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant={
                            p.approvalStatus === "APPROVED" ? "success" : "secondary"
                          }
                        >
                          {p.approvalStatus}
                        </Badge>
                        <Badge
                          variant={
                            p.paymentStatus === "PAID" ? "default" : "warning"
                          }
                        >
                          {p.paymentStatus}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {p.paymentStatus !== "PAID" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected(p);
                              setBonusTitle(p.bonuses[0]?.title ?? "Bonus");
                              setBonusAmount(p.earnings.bonusesTotal);
                              setDeductionTitle(
                                p.otherDeductions[0]?.title ?? "Other Deduction"
                              );
                              setDeductionAmount(p.deductions.otherDeductionsTotal);
                            }}
                          >
                            Breakdown
                          </Button>
                        )}
                        {p.approvalStatus === "DRAFT" && (
                          <Button size="sm" onClick={() => approve(p._id)}>
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            Approve
                          </Button>
                        )}
                        {p.approvalStatus === "APPROVED" &&
                          p.paymentStatus === "PENDING" && (
                            <Button size="sm" onClick={() => markPaid(p._id)}>
                              <DollarSign className="h-3.5 w-3.5 mr-1" />
                              Mark Paid
                            </Button>
                          )}
                        <a
                          href={`/api/payroll/${p._id}/payslip`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button size="sm" variant="outline">
                            <Download className="h-3.5 w-3.5 mr-1" />
                            PDF
                          </Button>
                        </a>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        title="Salary Breakdown & Adjustments"
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-lg bg-[hsl(var(--muted))] p-3 text-xs space-y-1">
              <p>
                Basic Monthly Salary:{" "}
                <strong>
                  {money(selected.salarySnapshot.basicMonthlySalary)}
                </strong>{" "}
                (Daily Rate:{" "}
                {money(selected.salarySnapshot.dailyRate)})
              </p>
              <p>
                Attendance Salary:{" "}
                <strong>
                  {money(selected.earnings.attendanceSalary)}
                </strong>{" "}
                | Overtime:{" "}
                <strong>{money(selected.earnings.overtimePay)}</strong>
              </p>
              <p>
                Late Deductions:{" "}
                <strong>
                  {money(selected.deductions.lateDeductions)}
                </strong>{" "}
                | Absence Deductions:{" "}
                <strong>
                  {money(selected.deductions.absenceDeductions)}
                </strong>
              </p>
            </div>

            <form onSubmit={saveAdjustments} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Bonus Title</Label>
                  <Input
                    value={bonusTitle}
                    onChange={(e) => setBonusTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Bonus Amount</Label>
                  <Input
                    type="number"
                    min="0"
                    value={bonusAmount}
                    onChange={(e) => setBonusAmount(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Other Deduction Title</Label>
                  <Input
                    value={deductionTitle}
                    onChange={(e) => setDeductionTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Other Deduction Amount</Label>
                  <Input
                    type="number"
                    min="0"
                    value={deductionAmount}
                    onChange={(e) => setDeductionAmount(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelected(null)}
                >
                  Close
                </Button>
                <Button type="submit">Recalculate & Save</Button>
              </div>
            </form>
          </div>
        )}
      </Dialog>
    </div>
  );
}
