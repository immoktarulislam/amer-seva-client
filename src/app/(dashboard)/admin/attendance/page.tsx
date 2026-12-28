"use client";

import { useEffect, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { AttendanceReportDownload } from "@/components/shared/attendance-report-download";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { DEC_2026_ATTENDANCE_REPORT } from "@/lib/attendance-reports";
import { formatMinutes, formatTime } from "@/lib/utils";
import type { AttendanceRecord, Employee } from "@/types";

export default function AdminAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");
  const [correctionOnly, setCorrectionOnly] = useState(false);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    employeeId: "",
    date: new Date().toISOString().slice(0, 10),
    status: "PRESENT",
    checkInTime: "10:00",
    checkOutTime: "18:00",
    notes: "",
  });

  async function load() {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ limit: "50" });
      if (filterDate) qs.set("date", filterDate);
      if (correctionOnly) qs.set("correctionStatus", "PENDING");

      const [attRes, empRes] = await Promise.all([
        apiFetch<AttendanceRecord[]>(`/api/attendance?${qs.toString()}`),
        apiFetch<Employee[]>("/api/employees?limit=100"),
      ]);
      setRecords(attRes.data);
      setEmployees(empRes.data);
      if (!manualForm.employeeId && empRes.data[0]) {
        setManualForm((prev) => ({
          ...prev,
          employeeId: empRes.data[0]!._id,
        }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterDate, correctionOnly]);

  async function reviewCorrection(id: string, decision: "APPROVED" | "REJECTED") {
    try {
      await apiFetch(`/api/attendance/${id}/correction/review`, {
        method: "PATCH",
        body: JSON.stringify({ decision }),
      });
      toast.success(`Correction ${decision.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  }

  async function submitManual(e: React.FormEvent) {
    e.preventDefault();
    try {
      const checkInIso = manualForm.checkInTime
        ? new Date(`${manualForm.date}T${manualForm.checkInTime}:00`).toISOString()
        : undefined;
      const checkOutIso = manualForm.checkOutTime
        ? new Date(`${manualForm.date}T${manualForm.checkOutTime}:00`).toISOString()
        : undefined;

      await apiFetch("/api/attendance/manual", {
        method: "POST",
        body: JSON.stringify({
          employeeId: manualForm.employeeId,
          date: manualForm.date,
          status: manualForm.status,
          checkInTime: checkInIso,
          checkOutTime: checkOutIso,
          notes: manualForm.notes || undefined,
        }),
      });
      toast.success("Manual attendance saved");
      setManualOpen(false);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Attendance Management</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Monitor daily check-ins, late arrivals, working hours, and correction requests
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AttendanceReportDownload report={DEC_2026_ATTENDANCE_REPORT} />
          <Button size="sm" onClick={() => setManualOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Manual Attendance
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Label>Filter Date:</Label>
            <Input
              type="date"
              className="w-44"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
            {filterDate && (
              <Button variant="ghost" size="sm" onClick={() => setFilterDate("")}>
                Clear
              </Button>
            )}
          </div>
          <Button
            variant={correctionOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setCorrectionOnly((v) => !v)}
          >
            Pending Corrections Only
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : records.length === 0 ? (
        <EmptyState
          title="No attendance records"
          description="Try clearing your date or correction filters."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Worked</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Correction</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((rec) => {
                const emp =
                  typeof rec.employeeId === "object" ? rec.employeeId : null;
                return (
                  <TableRow key={rec._id}>
                    <TableCell>
                      <p className="font-medium">{emp?.fullName ?? "Employee"}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {emp?.employeeCode}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{rec.date}</TableCell>
                    <TableCell>{formatTime(rec.checkInTime)}</TableCell>
                    <TableCell>{formatTime(rec.checkOutTime)}</TableCell>
                    <TableCell>
                      {formatMinutes(rec.totalWorkingMinutes)}
                      {rec.isLate && (
                        <span className="block text-[11px] text-amber-600">
                          Late {rec.lateMinutes}m
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          rec.status === "PRESENT"
                            ? "success"
                            : rec.status === "HALF_DAY"
                            ? "warning"
                            : rec.status === "ABSENT"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {rec.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {rec.correction?.status === "PENDING" ? (
                        <div className="space-y-1">
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">
                            {rec.correction.reason}
                          </p>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              onClick={() => reviewCorrection(rec._id, "APPROVED")}
                            >
                              <Check className="h-3.5 w-3.5 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => reviewCorrection(rec._id, "REJECTED")}
                            >
                              <X className="h-3.5 w-3.5 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">
                          {rec.correction?.status ?? "NONE"}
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

      <Dialog
        open={manualOpen}
        onOpenChange={setManualOpen}
        title="Manual Attendance Entry"
      >
        <form onSubmit={submitManual} className="space-y-4">
          <div className="space-y-1">
            <Label>Employee</Label>
            <Select
              value={manualForm.employeeId}
              onChange={(e) =>
                setManualForm({ ...manualForm, employeeId: e.target.value })
              }
            >
              {employees.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.employeeCode} — {e.fullName}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Date</Label>
              <Input
                type="date"
                required
                value={manualForm.date}
                onChange={(e) =>
                  setManualForm({ ...manualForm, date: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={manualForm.status}
                onChange={(e) =>
                  setManualForm({ ...manualForm, status: e.target.value })
                }
              >
                <option value="PRESENT">PRESENT</option>
                <option value="HALF_DAY">HALF_DAY</option>
                <option value="ABSENT">ABSENT</option>
                <option value="ON_LEAVE">ON_LEAVE</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Check-In Time</Label>
              <Input
                type="time"
                value={manualForm.checkInTime}
                onChange={(e) =>
                  setManualForm({ ...manualForm, checkInTime: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Check-Out Time</Label>
              <Input
                type="time"
                value={manualForm.checkOutTime}
                onChange={(e) =>
                  setManualForm({ ...manualForm, checkOutTime: e.target.value })
                }
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Notes</Label>
            <Input
              value={manualForm.notes}
              onChange={(e) =>
                setManualForm({ ...manualForm, notes: e.target.value })
              }
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setManualOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Record</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
