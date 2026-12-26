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
import { HolidayAttendanceCalendar } from "@/components/widgets/holiday-calendar";
import { apiFetch } from "@/lib/api-client";
import type { HolidayItem } from "@/types";

export default function PortalHolidaysPage() {
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<HolidayItem[]>("/api/holidays")
      .then((res) => setHolidays(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Holiday Calendar</h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          View upcoming national, company, and optional holidays
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <HolidayAttendanceCalendar holidays={holidays} />
          {holidays.length === 0 ? (
            <EmptyState
              title="No holidays listed"
              description="Company holidays added by HR will appear here."
            />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Holiday</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holidays.map((h) => (
                    <TableRow key={h._id}>
                      <TableCell className="font-medium">{h.name}</TableCell>
                      <TableCell className="font-mono text-xs">{h.date}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{h.type}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
