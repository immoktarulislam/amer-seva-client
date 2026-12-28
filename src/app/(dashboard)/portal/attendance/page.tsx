"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { formatMinutes, formatTime } from "@/lib/utils";
import type { AttendanceRecord, HolidayItem } from "@/types";

export default function PortalAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<AttendanceRecord | null>(null);
  const [reqCheckIn, setReqCheckIn] = useState("");
  const [reqCheckOut, setReqCheckOut] = useState("");
  const [reason, setReason] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [attRes, holRes] = await Promise.all([
        apiFetch<AttendanceRecord[]>("/api/attendance/my?limit=60"),
        apiFetch<HolidayItem[]>("/api/holidays"),
      ]);
      setRecords(attRes.data);
      setHolidays(holRes.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitCorrection(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    try {
      await apiFetch(`/api/attendance/${selected._id}/correction`, {
        method: "POST",
        body: JSON.stringify({
          requestedCheckIn: reqCheckIn
            ? new Date(`${selected.date}T${reqCheckIn}:00`).toISOString()
            : undefined,
          requestedCheckOut: reqCheckOut
            ? new Date(`${selected.date}T${reqCheckOut}:00`).toISOString()
            : undefined,
          reason,
        }),
      });
      toast.success("Correction request submitted for admin approval");
      setSelected(null);
      setReason("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Attendance</h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Monthly attendance calendar, working hours log, and correction requests
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="space-y-6">
          <HolidayAttendanceCalendar holidays={holidays} attendance={records} />

          {records.length === 0 ? (
            <EmptyState
              title="No attendance history yet"
              description="Your daily check-ins and check-outs will appear here."
            />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead>Worked</TableHead>
                    <TableHead>Late</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Correction</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((r) => (
                    <TableRow key={r._id}>
                      <TableCell className="font-mono text-xs">{r.date}</TableCell>
                      <TableCell>{formatTime(r.checkInTime)}</TableCell>
                      <TableCell>{formatTime(r.checkOutTime)}</TableCell>
                      <TableCell>{formatMinutes(r.totalWorkingMinutes)}</TableCell>
                      <TableCell>
                        {r.isLate ? (
                          <span className="text-amber-600 text-xs font-medium">
                            {r.lateMinutes}m
                          </span>
                        ) : (
                          "On time"
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            r.status === "PRESENT"
                              ? "success"
                              : r.status === "HALF_DAY"
                              ? "warning"
                              : r.status === "ABSENT"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {r.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.correction?.status && r.correction.status !== "NONE" ? (
                          <Badge variant="outline">{r.correction.status}</Badge>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected(r);
                              setReqCheckIn("10:00");
                              setReqCheckOut("18:00");
                            }}
                          >
                            Request Fix
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        title={`Request Correction (${selected?.date ?? ""})`}
      >
        <form onSubmit={submitCorrection} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Requested Check-In</Label>
              <Input
                type="time"
                value={reqCheckIn}
                onChange={(e) => setReqCheckIn(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Requested Check-Out</Label>
              <Input
                type="time"
                value={reqCheckOut}
                onChange={(e) => setReqCheckOut(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Reason *</Label>
            <Textarea
              required
              minLength={5}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelected(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
