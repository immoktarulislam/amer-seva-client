"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, MONTH_NAMES } from "@/lib/utils";
import type { AttendanceRecord, HolidayItem } from "@/types";

export function HolidayAttendanceCalendar({
  holidays,
  attendance = [],
}: {
  holidays: HolidayItem[];
  attendance?: AttendanceRecord[];
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0..11

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();

  const holidayMap = new Map(holidays.map((h) => [h.date, h]));
  const attendanceMap = new Map(attendance.map((a) => [a.date, a]));

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const cells: Array<number | null> = [];
  for (let i = 0; i < startDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle>
          {MONTH_NAMES[month]} {year}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[hsl(var(--muted-foreground))] mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="h-12 rounded-md" />;
            }

            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
              day
            ).padStart(2, "0")}`;
            const holiday = holidayMap.get(dateStr);
            const att = attendanceMap.get(dateStr);

            return (
              <div
                key={dateStr}
                title={holiday ? `${holiday.name} (${holiday.type})` : att?.status}
                className={cn(
                  "h-12 rounded-lg border p-1 flex flex-col justify-between text-xs",
                  holiday
                    ? "bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950/60 dark:border-blue-800 dark:text-blue-200"
                    : att?.status === "PRESENT"
                    ? "bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900"
                    : att?.status === "HALF_DAY"
                    ? "bg-amber-50/70 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900"
                    : att?.status === "ABSENT"
                    ? "bg-red-50/70 border-red-200 dark:bg-red-950/40 dark:border-red-900"
                    : "border-[hsl(var(--border))]"
                )}
              >
                <span className="font-semibold text-[11px] leading-none">
                  {day}
                </span>
                {holiday ? (
                  <span className="truncate text-[9px] font-medium">
                    {holiday.name}
                  </span>
                ) : att ? (
                  <span className="truncate text-[9px] font-medium">
                    {att.status.replace("_", " ")}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3 mt-4 text-[11px] text-[hsl(var(--muted-foreground))]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Holiday
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Half-Day
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Absent
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
