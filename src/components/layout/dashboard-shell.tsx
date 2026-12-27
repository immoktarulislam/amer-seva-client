"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  Building2,
  CalendarDays,
  Clock,
  DollarSign,
  FileCheck2,
  Fingerprint,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  PlaneTakeoff,
  Settings,
  ShieldAlert,
  Sun,
  UserCheck,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { NotificationItem, UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/employees", label: "Employees", icon: Users },
  { href: "/admin/departments", label: "Departments", icon: Building2 },
  { href: "/admin/attendance", label: "Attendance", icon: UserCheck },
  { href: "/admin/biometric", label: "Biometric Import", icon: Fingerprint },
  { href: "/admin/overtime", label: "Overtime", icon: Clock },
  { href: "/admin/payroll", label: "Payroll", icon: DollarSign },
  { href: "/admin/leaves", label: "Leave Requests", icon: PlaneTakeoff },
  { href: "/admin/holidays", label: "Holidays", icon: CalendarDays },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
  { href: "/admin/settings", label: "Company Settings", icon: Settings },
];

const PORTAL_NAV: NavItem[] = [
  { href: "/portal", label: "My Workspace", icon: LayoutDashboard },
  { href: "/portal/profile", label: "Profile & ID Card", icon: UserCircle },
  { href: "/portal/attendance", label: "My Attendance", icon: UserCheck },
  { href: "/portal/overtime", label: "My Overtime", icon: Clock },
  { href: "/portal/payroll", label: "My Salary & Payslips", icon: FileCheck2 },
  { href: "/portal/leaves", label: "Leave Requests", icon: PlaneTakeoff },
  { href: "/portal/holidays", label: "Holiday Calendar", icon: CalendarDays },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { data: session, isPending } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const user = session?.user as
    | { id: string; name: string; email: string; role?: UserRole }
    | undefined;
  const role: UserRole = user?.role ?? "EMPLOYEE";
  const isAdmin = role === "SUPER_ADMIN" || role === "HR_ADMIN";

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    apiFetch<{ items: NotificationItem[]; unreadCount: number }>(
      "/api/notifications"
    )
      .then((res) => {
        setNotifications(res.data.items);
        setUnreadCount(res.data.unreadCount);
      })
      .catch(() => {});
  }, [session?.user, pathname]);

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out");
    router.replace("/login");
  }

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      toast.error("Failed to mark notifications read");
    }
  }

  if (isPending || !session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          Verifying session...
        </p>
      </div>
    );
  }

  const navGroups = isAdmin
    ? [
        { title: "Administration", items: ADMIN_NAV },
        { title: "My Self-Service", items: PORTAL_NAV },
      ]
    : [{ title: "Employee Portal", items: PORTAL_NAV }];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F294A] text-white">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link href={isAdmin ? "/admin" : "/portal"} className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center font-bold text-sm">
            AP
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">amer-porichoi</p>
            <p className="text-[10px] text-blue-200 mt-1">Embroidery HRMS</p>
          </div>
        </Link>
        <button
          type="button"
          className="lg:hidden p-1 text-blue-200"
          onClick={() => setMobileOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-white text-[#0F294A] font-medium shadow-xs"
                        : "text-blue-100 hover:bg-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="rounded-lg bg-white/10 p-3 mb-2">
          <p className="text-xs font-semibold truncate">{user?.name}</p>
          <p className="text-[11px] text-blue-200 truncate">{user?.email}</p>
          <Badge className="mt-2 bg-blue-500/30 text-blue-100 border-0 text-[10px]">
            {role.replace("_", " ")}
          </Badge>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-blue-100 hover:bg-white/10 hover:text-white"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[hsl(var(--background))]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[hsl(var(--border))]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-sm sm:text-base font-semibold">
                amer-porichoi
              </h1>
              <p className="text-[11px] text-[hsl(var(--muted-foreground))] hidden sm:block">
                {isAdmin
                  ? "Embroidery Studio Control Center"
                  : "Employee Self-Service Portal"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 relative">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            <Button
              variant="outline"
              size="icon"
              className="relative"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full bg-red-600 text-[10px] font-bold text-white flex items-center justify-center px-1">
                  {unreadCount}
                </span>
              )}
            </Button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-xl p-3 z-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold">Notifications</span>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] text-blue-600 hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[hsl(var(--muted-foreground))] py-4 text-center">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n._id}
                        className={cn(
                          "rounded-lg p-2.5 text-xs border border-[hsl(var(--border))]",
                          !n.isRead && "bg-blue-50/70 dark:bg-blue-950/30"
                        )}
                      >
                        <p className="font-medium">{n.title}</p>
                        <p className="text-[hsl(var(--muted-foreground))] mt-0.5">
                          {n.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
