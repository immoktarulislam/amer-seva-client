"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  DollarSign,
  MapPin,
  Megaphone,
  PlaneTakeoff,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import {
  AttendanceTrendChart,
  DepartmentStatsChart,
} from "@/components/charts/attendance-charts";
import { AttendanceReportDownload } from "@/components/shared/attendance-report-download";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/shared/states";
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
import { DEC_2026_ATTENDANCE_REPORT } from "@/lib/attendance-reports";
import { formatCurrency } from "@/lib/utils";
import type { AnnouncementItem, HolidayItem, WeatherData } from "@/types";

interface AdminDashboardData {
  today: string;
  kpis: {
    totalEmployees: number;
    presentToday: number;
    absentToday: number;
    lateArrivalsToday: number;
    employeesOnLeave: number;
    totalMonthlySalary: number;
    totalOvertimeHours: number;
  };
  pendingApprovals: {
    attendanceCorrections: number;
    leaveRequests: number;
    overtimeRequests: number;
  };
  attendanceTrend: Array<{
    _id: string;
    present: number;
    late: number;
    absent: number;
    onLeave: number;
  }>;
  departmentStats: Array<{
    departmentId: string;
    name: string;
    code: string;
    employeeCount: number;
  }>;
  checkInLocations: Array<{
    attendanceId: string;
    employee?: { fullName?: string; employeeCode?: string };
    checkInTime?: string;
    checkInLocation?: { lat: number; lng: number; address?: string };
  }>;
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
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AdminDashboardData>("/api/dashboard/admin");
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error || "Admin access required"}
        onRetry={loadDashboard}
      />
    );
  }

  const currency = data.companySettings.currency || "INR";
  const kpiCards = [
    {
      label: "Total Employees",
      value: data.kpis.totalEmployees,
      icon: Users,
      tone: "text-[#0F294A] bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300",
    },
    {
      label: "Present Today",
      value: data.kpis.presentToday,
      icon: UserCheck,
      tone: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300",
    },
    {
      label: "Absent Today",
      value: data.kpis.absentToday,
      icon: UserX,
      tone: "text-red-700 bg-red-50 dark:bg-red-950/60 dark:text-red-300",
    },
    {
      label: "Late Arrivals",
      value: data.kpis.lateArrivalsToday,
      icon: AlertCircle,
      tone: "text-amber-700 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300",
    },
    {
      label: "On Leave",
      value: data.kpis.employeesOnLeave,
      icon: PlaneTakeoff,
      tone: "text-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300",
    },
    {
      label: "Monthly Payroll",
      value: formatCurrency(data.kpis.totalMonthlySalary, currency),
      icon: DollarSign,
      tone: "text-[#0F294A] bg-slate-100 dark:bg-slate-800 dark:text-slate-200",
    },
    {
      label: "Overtime Hours (Mo)",
      value: `${data.kpis.totalOvertimeHours}h`,
      icon: Clock,
      tone: "text-blue-700 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300",
    },
  ];

  const markers: MapMarkerPoint[] = [
    {
      lat: data.companySettings.location.latitude,
      lng: data.companySettings.location.longitude,
      title: `${data.companySettings.companyName} HQ`,
      subtitle: data.companySettings.location.address,
      isHq: true,
    },
    ...data.checkInLocations
      .filter((c) => c.checkInLocation)
      .map((c) => ({
        lat: c.checkInLocation!.lat,
        lng: c.checkInLocation!.lng,
        title: c.employee?.fullName || "Employee Check-in",
        subtitle: `${c.employee?.employeeCode ?? ""} · Consented Check-In`,
      })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Workforce overview for {data.today}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/employees">
            <Button variant="outline" size="sm">
              Manage Employees
            </Button>
          </Link>
          <AttendanceReportDownload report={DEC_2026_ATTENDANCE_REPORT} />
          <Link href="/admin/payroll">
            <Button size="sm">Run Monthly Payroll</Button>
          </Link>
        </div>
      </div>

      {/* Live Clock + Weather */}
      <div className="grid gap-4 md:grid-cols-2">
        <LiveClock
          timeZone={data.companySettings.timezone}
          companyName={data.companySettings.companyName}
        />
        <WeatherWidget weather={data.weather} />
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                    {item.label}
                  </span>
                  <div className={`rounded-lg p-2 ${item.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-xl font-bold tabular-nums">{item.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pending Approvals Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/admin/attendance">
          <Card className="hover:border-[#0F294A] transition-colors">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  Pending Attendance Corrections
                </p>
                <p className="text-lg font-bold mt-0.5">
                  {data.pendingApprovals.attendanceCorrections}
                </p>
              </div>
              <Badge variant={data.pendingApprovals.attendanceCorrections > 0 ? "warning" : "secondary"}>
                Review
              </Badge>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/leaves">
          <Card className="hover:border-[#0F294A] transition-colors">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  Pending Leave Requests
                </p>
                <p className="text-lg font-bold mt-0.5">
                  {data.pendingApprovals.leaveRequests}
                </p>
              </div>
              <Badge variant={data.pendingApprovals.leaveRequests > 0 ? "warning" : "secondary"}>
                Review
              </Badge>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/overtime">
          <Card className="hover:border-[#0F294A] transition-colors">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  Pending Overtime Approvals
                </p>
                <p className="text-lg font-bold mt-0.5">
                  {data.pendingApprovals.overtimeRequests}
                </p>
              </div>
              <Badge variant={data.pendingApprovals.overtimeRequests > 0 ? "warning" : "secondary"}>
                Review
              </Badge>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceTrendChart data={data.attendanceTrend} />
        <DepartmentStatsChart data={data.departmentStats} />
      </div>

      {/* Map + Holidays & Announcements */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0F294A]" />
                Company HQ & Consented Check-In Map
              </CardTitle>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                {data.companySettings.location.address} ({data.checkInLocations.length} consented check-ins today)
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <OpenStreetMapView
              center={{
                lat: data.companySettings.location.latitude,
                lng: data.companySettings.location.longitude,
              }}
              markers={markers}
              heightClass="h-80"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#0F294A]" />
                Upcoming Holidays
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.upcomingHolidays.length === 0 ? (
                <EmptyState
                  title="No upcoming holidays"
                  description="Add national or company holidays in the Holidays tab."
                />
              ) : (
                data.upcomingHolidays.map((h) => (
                  <div
                    key={h._id}
                    className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-2 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{h.name}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {h.date}
                      </p>
                    </div>
                    <Badge variant="outline">{h.type}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-[#0F294A]" />
                Announcements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.announcements.length === 0 ? (
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  No active announcements.
                </p>
              ) : (
                data.announcements.map((a) => (
                  <div
                    key={a._id}
                    className="rounded-lg border border-[hsl(var(--border))] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">{a.title}</p>
                      <Badge
                        variant={
                          a.priority === "URGENT"
                            ? "destructive"
                            : a.priority === "IMPORTANT"
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {a.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1 line-clamp-2">
                      {a.content}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
