"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
} from "lucide-react";
import { toast } from "sonner";
import { ErrorState, LoadingSkeleton } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LiveClock } from "@/components/widgets/live-clock";
import {
  OpenStreetMapView,
  type MapMarkerPoint,
} from "@/components/widgets/open-street-map";
import { WeatherWidget } from "@/components/widgets/weather-widget";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatMinutes, formatTime } from "@/lib/utils";
import type {
  AnnouncementItem,
  AttendanceRecord,
  Employee,
  HolidayItem,
  PayrollRecord,
  WeatherData,
} from "@/types";

interface PortalData {
  today: string;
  todayAttendance: AttendanceRecord | null;
  monthlySummary: {
    presentDays: number;
    halfDays: number;
    lateDays: number;
    approvedOvertimeHours: number;
    pendingLeavesCount: number;
  };
  latestPayslip: PayrollRecord | null;
  upcomingHolidays: HolidayItem[];
  announcements: AnnouncementItem[];
  weather: WeatherData;
  companySettings: {
    companyName: string;
    timezone: string;
    currency: string;
    location: {
      address: string;
      city: string;
      country: string;
      latitude: number;
      longitude: number;
    };
    enableLocationCapture: boolean;
  };
}

export default function EmployeePortalPage() {
  const [data, setData] = useState<PortalData | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [punching, setPunching] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [portalRes, meRes] = await Promise.all([
        apiFetch<PortalData>("/api/dashboard/portal"),
        apiFetch<{ employee: Employee }>("/api/employees/me"),
      ]);
      setData(portalRes.data);
      setEmployee(meRes.data.employee);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portal");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function captureOptionalLocation(): Promise<
    { lat: number; lng: number; accuracy?: number } | undefined
  > {
    if (
      !data?.companySettings.enableLocationCapture ||
      !employee?.locationConsent?.granted ||
      typeof navigator === "undefined" ||
      !navigator.geolocation
    ) {
      return undefined;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          }),
        () => resolve(undefined),
        { timeout: 4000 }
      );
    });
  }

  async function handleCheckIn() {
    setPunching(true);
    try {
      const location = await captureOptionalLocation();
      await apiFetch("/api/attendance/check-in", {
        method: "POST",
        body: JSON.stringify({ location }),
      });
      toast.success("Checked in successfully");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Check-in failed");
    } finally {
      setPunching(false);
    }
  }

  async function handleCheckOut() {
    setPunching(true);
    try {
      const location = await captureOptionalLocation();
      await apiFetch("/api/attendance/check-out", {
        method: "POST",
        body: JSON.stringify({ location }),
      });
      toast.success("Checked out successfully");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Check-out failed");
    } finally {
      setPunching(false);
    }
  }

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error || !data) {
    return <ErrorState message={error || "Unable to load"} onRetry={load} />;
  }

  const todayAtt = data.todayAttendance;
  const markers: MapMarkerPoint[] = [
    {
      lat: data.companySettings.location.latitude,
      lng: data.companySettings.location.longitude,
      title: `${data.companySettings.companyName} HQ`,
      subtitle: data.companySettings.location.address,
      isHq: true,
    },
  ];
  if (todayAtt?.checkInLocation?.consentVerified) {
    markers.push({
      lat: todayAtt.checkInLocation.lat,
      lng: todayAtt.checkInLocation.lng,
      title: "My Check-In Location",
      subtitle: formatTime(todayAtt.checkInTime, data.companySettings.timezone),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome, {employee?.fullName || "Team Member"}
          </h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            {employee?.employeeCode} · {employee?.designation} · Shift:{" "}
            {employee?.shift.startTime} - {employee?.shift.endTime}
          </p>
        </div>
        <Link href="/portal/profile">
          <Button variant="outline" size="sm">
            View Employee ID Card
          </Button>
        </Link>
      </div>

      {/* Clock + Weather */}
      <div className="grid gap-4 md:grid-cols-2">
        <LiveClock
          timeZone={data.companySettings.timezone}
          companyName={data.companySettings.companyName}
        />
        <WeatherWidget weather={data.weather} />
      </div>

      {/* Today's Attendance & Quick Stats */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Today&apos;s Attendance ({data.today})</span>
              {todayAtt ? (
                <Badge
                  variant={
                    todayAtt.status === "PRESENT"
                      ? "success"
                      : todayAtt.status === "HALF_DAY"
                      ? "warning"
                      : "secondary"
                  }
                >
                  {todayAtt.status}
                </Badge>
              ) : (
                <Badge variant="outline">Not Checked In</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-[hsl(var(--muted))] p-4 text-center">
              <div>
                <p className="text-[11px] text-[hsl(var(--muted-foreground))]">
                  Check In
                </p>
                <p className="text-base font-bold mt-0.5">
                  {formatTime(
                    todayAtt?.checkInTime,
                    data.companySettings.timezone
                  )}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[hsl(var(--muted-foreground))]">
                  Check Out
                </p>
                <p className="text-base font-bold mt-0.5">
                  {formatTime(
                    todayAtt?.checkOutTime,
                    data.companySettings.timezone
                  )}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[hsl(var(--muted-foreground))]">
                  Worked
                </p>
                <p className="text-base font-bold mt-0.5">
                  {todayAtt
                    ? formatMinutes(todayAtt.totalWorkingMinutes)
                    : "0h 0m"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Location sharing:{" "}
                <strong>
                  {employee?.locationConsent?.granted
                    ? "Enabled (with consent)"
                    : "Disabled"}
                </strong>{" "}
                ·{" "}
                <Link href="/portal/profile" className="underline">
                  Manage consent
                </Link>
              </p>

              <div className="flex gap-2">
                {!todayAtt?.checkInTime && (
                  <Button onClick={handleCheckIn} disabled={punching}>
                    <LogIn className="h-4 w-4 mr-1.5" />
                    {punching ? "Processing..." : "Check In Now"}
                  </Button>
                )}
                {todayAtt?.checkInTime && !todayAtt?.checkOutTime && (
                  <Button
                    variant="destructive"
                    onClick={handleCheckOut}
                    disabled={punching}
                  >
                    <LogOut className="h-4 w-4 mr-1.5" />
                    {punching ? "Processing..." : "Check Out Now"}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>This Month Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[hsl(var(--muted-foreground))]">
                Present Days
              </span>
              <span className="font-semibold">
                {data.monthlySummary.presentDays}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[hsl(var(--muted-foreground))]">
                Half-Days
              </span>
              <span className="font-semibold">
                {data.monthlySummary.halfDays}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[hsl(var(--muted-foreground))]">
                Late Arrivals
              </span>
              <span className="font-semibold text-amber-600">
                {data.monthlySummary.lateDays}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[hsl(var(--muted-foreground))]">
                Approved Overtime
              </span>
              <span className="font-semibold inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {data.monthlySummary.approvedOvertimeHours}h
              </span>
            </div>
            {data.latestPayslip && (
              <div className="pt-2 border-t border-[hsl(var(--border))] flex items-center justify-between">
                <span className="text-xs text-[hsl(var(--muted-foreground))]">
                  Latest Net Pay ({data.latestPayslip.month}/
                  {data.latestPayslip.year})
                </span>
                <Link
                  href="/portal/payroll"
                  className="font-bold text-[#0F294A] dark:text-blue-400 hover:underline"
                >
                  {formatCurrency(
                    data.latestPayslip.netSalary,
                    data.companySettings.currency
                  )}
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Map + Holidays + Announcements */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0F294A]" />
              Company & Check-In Location Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            <OpenStreetMapView
              center={{
                lat: data.companySettings.location.latitude,
                lng: data.companySettings.location.longitude,
              }}
              markers={markers}
              heightClass="h-72"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                Upcoming Holidays
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.upcomingHolidays.map((h) => (
                <div
                  key={h._id}
                  className="flex items-center justify-between text-xs border-b border-[hsl(var(--border))] pb-2 last:border-0"
                >
                  <div>
                    <p className="font-medium">{h.name}</p>
                    <p className="text-[hsl(var(--muted-foreground))]">
                      {h.date}
                    </p>
                  </div>
                  <Badge variant="outline">{h.type}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="h-4 w-4" />
                Announcements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.announcements.map((a) => (
                <div
                  key={a._id}
                  className="rounded-lg border border-[hsl(var(--border))] p-2.5 text-xs"
                >
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-[hsl(var(--muted-foreground))] mt-0.5">
                    {a.content}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
