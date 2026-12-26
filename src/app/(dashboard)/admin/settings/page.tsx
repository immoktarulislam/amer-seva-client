"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { LoadingSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label, Select } from "@/components/ui/label";
import { apiFetch } from "@/lib/api-client";
import type { CompanySettingsData } from "@/types";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<CompanySettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<CompanySettingsData>("/api/settings")
      .then((res) => setSettings(res.data))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await apiFetch<CompanySettingsData>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify({
          companyName: settings.companyName,
          timezone: settings.timezone,
          currency: settings.currency,
          location: settings.location,
          defaultShift: settings.defaultShift,
          attendancePolicy: settings.attendancePolicy,
          overtimePolicy: settings.overtimePolicy,
          payrollPolicy: settings.payrollPolicy,
        }),
      });
      setSettings(res.data);
      toast.success("Company policies saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !settings) return <LoadingSkeleton rows={6} />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Company Settings</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Configure company location, timezone, shift rules, overtime, and payroll policies
          </p>
        </div>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4 mr-1.5" />
          {saving ? "Saving..." : "Save Policies"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Organization & HQ Location</CardTitle>
            <CardDescription>Used for Live Clock, Weather API, and OpenStreetMap</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Company Name</Label>
              <Input
                value={settings.companyName}
                onChange={(e) =>
                  setSettings({ ...settings, companyName: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Timezone (IANA)</Label>
              <Input
                value={settings.timezone}
                onChange={(e) =>
                  setSettings({ ...settings, timezone: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Currency</Label>
              <Input
                value={settings.currency}
                onChange={(e) =>
                  setSettings({ ...settings, currency: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>City</Label>
              <Input
                value={settings.location.city}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    location: { ...settings.location, city: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>HQ Address</Label>
              <Input
                value={settings.location.address}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    location: { ...settings.location, address: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Latitude</Label>
              <Input
                type="number"
                step="0.0001"
                value={settings.location.latitude}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    location: {
                      ...settings.location,
                      latitude: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Longitude</Label>
              <Input
                type="number"
                step="0.0001"
                value={settings.location.longitude}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    location: {
                      ...settings.location,
                      longitude: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payroll Policy (Methods 1 & 2)</CardTitle>
            <CardDescription>
              Configure divisors, late penalties, and absence deduction rules
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Default Payroll Method</Label>
              <Select
                value={settings.payrollPolicy.defaultMethod}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payrollPolicy: {
                      ...settings.payrollPolicy,
                      defaultMethod: e.target.value as "PRESENT_DAY" | "LATE_DEDUCTION",
                    },
                  })
                }
              >
                <option value="PRESENT_DAY">Method 1: Present-Day Based</option>
                <option value="LATE_DEDUCTION">Method 2: Late Deduction Based</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Salary Divisor Mode</Label>
              <Select
                value={settings.payrollPolicy.salaryDivisorMode}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payrollPolicy: {
                      ...settings.payrollPolicy,
                      salaryDivisorMode: e.target.value as
                        | "FIXED_30"
                        | "CALENDAR_DAYS"
                        | "WORKING_DAYS",
                    },
                  })
                }
              >
                <option value="FIXED_30">Fixed Divisor (e.g. 30)</option>
                <option value="CALENDAR_DAYS">Actual Calendar Days</option>
                <option value="WORKING_DAYS">Working Days Only</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Fixed Divisor</Label>
              <Input
                type="number"
                min="1"
                max="31"
                value={settings.payrollPolicy.fixedDivisor}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payrollPolicy: {
                      ...settings.payrollPolicy,
                      fixedDivisor: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Late Deduction Mode (Method 2)</Label>
              <Select
                value={settings.payrollPolicy.lateDeductionMode}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payrollPolicy: {
                      ...settings.payrollPolicy,
                      lateDeductionMode: e.target.value as
                        | "FIXED_PER_LATE"
                        | "PER_MINUTE"
                        | "LATE_THRESHOLD_HALF_DAY",
                    },
                  })
                }
              >
                <option value="FIXED_PER_LATE">Fixed Amount Per Late</option>
                <option value="PER_MINUTE">Per Late Minute</option>
                <option value="LATE_THRESHOLD_HALF_DAY">
                  N Lates = Half-Day Deduction
                </option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Late Penalty Amount</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={settings.payrollPolicy.latePenaltyAmount}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payrollPolicy: {
                      ...settings.payrollPolicy,
                      latePenaltyAmount: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Lates Per Half-Day</Label>
              <Input
                type="number"
                min="1"
                value={settings.payrollPolicy.lateCountForHalfDay}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payrollPolicy: {
                      ...settings.payrollPolicy,
                      lateCountForHalfDay: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance & Overtime Policy</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Grace Period (minutes)</Label>
              <Input
                type="number"
                min="0"
                value={settings.attendancePolicy.gracePeriodMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    attendancePolicy: {
                      ...settings.attendancePolicy,
                      gracePeriodMinutes: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Half-Day Threshold (minutes)</Label>
              <Input
                type="number"
                min="30"
                value={settings.attendancePolicy.halfDayThresholdMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    attendancePolicy: {
                      ...settings.attendancePolicy,
                      halfDayThresholdMinutes: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Min Overtime Threshold (minutes)</Label>
              <Input
                type="number"
                min="0"
                value={settings.overtimePolicy.minOvertimeMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    overtimePolicy: {
                      ...settings.overtimePolicy,
                      minOvertimeMinutes: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Default Overtime Multiplier</Label>
              <Input
                type="number"
                min="1"
                step="0.1"
                value={settings.overtimePolicy.defaultMultiplier}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    overtimePolicy: {
                      ...settings.overtimePolicy,
                      defaultMultiplier: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
