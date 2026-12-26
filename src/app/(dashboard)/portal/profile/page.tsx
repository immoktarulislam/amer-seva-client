"use client";

import { useEffect, useState } from "react";
import { Download, Printer, Save, User } from "lucide-react";
import { toast } from "sonner";
import { LoadingSkeleton } from "@/components/shared/states";
import { ProfilePhotoInput } from "@/components/shared/profile-photo-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api-client";
import type { Employee } from "@/types";

export default function PortalProfilePage() {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    phone: "",
    profilePhoto: "",
    city: "",
    country: "",
    locationConsentGranted: false,
  });

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<{ employee: Employee }>("/api/employees/me");
      const emp = res.data.employee;
      setEmployee(emp);
      setForm({
        phone: emp.phone,
        profilePhoto: emp.profilePhoto ?? "",
        city: emp.address?.city ?? "",
        country: emp.address?.country ?? "",
        locationConsentGranted: emp.locationConsent?.granted ?? false,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePhotoCommit(profilePhoto: string) {
    setForm((prev) => ({ ...prev, profilePhoto }));
    try {
      const res = await apiFetch<Employee>("/api/employees/me", {
        method: "PATCH",
        body: JSON.stringify({ profilePhoto }),
      });
      setEmployee((prev) =>
        prev
          ? { ...prev, profilePhoto: res.data?.profilePhoto || undefined }
          : prev
      );
      toast.success(
        profilePhoto ? "Profile photo updated" : "Profile photo removed"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo update failed");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/api/employees/me", {
        method: "PATCH",
        body: JSON.stringify({
          phone: form.phone,
          profilePhoto: form.profilePhoto,
          address: {
            ...employee?.address,
            city: form.city,
            country: form.country,
          },
          locationConsentGranted: form.locationConsentGranted,
        }),
      });
      toast.success("Profile updated");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  }

  if (loading || !employee) return <LoadingSkeleton rows={4} />;

  const deptName =
    typeof employee.departmentId === "object"
      ? employee.departmentId.name
      : "Department";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Personal Profile & Employee ID Card
        </h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Manage your contact details, geolocation check-in consent, and digital ID
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Digital Employee ID Card */}
        <Card className="overflow-hidden border-2 border-[#0F294A]/20">
          <div className="bg-[#0F294A] text-white p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-blue-200">
                amer-porichoi
              </p>
              <h3 className="text-lg font-bold">OFFICIAL EMPLOYEE ID</h3>
            </div>
            <Badge className="bg-white/20 text-white border-0">
              {employee.employmentStatus}
            </Badge>
          </div>
          <CardContent className="p-6 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
            <div className="h-24 w-24 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-[#0F294A]/20 flex items-center justify-center overflow-hidden shrink-0">
              {employee.profilePhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={employee.profilePhoto}
                  alt={employee.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-10 w-10 text-slate-400" />
              )}
            </div>
            <div className="space-y-1.5 text-sm flex-1 text-center sm:text-left">
              <p className="text-xl font-bold">{employee.fullName}</p>
              <p className="text-[#0F294A] dark:text-blue-400 font-medium">
                {employee.designation}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div>
                  <span className="text-[hsl(var(--muted-foreground))]">
                    Employee ID:
                  </span>
                  <p className="font-mono font-semibold">
                    {employee.employeeCode}
                  </p>
                </div>
                <div>
                  <span className="text-[hsl(var(--muted-foreground))]">
                    Biometric ID:
                  </span>
                  <p className="font-mono font-semibold">
                    {employee.biometricId ?? "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[hsl(var(--muted-foreground))]">
                    Department:
                  </span>
                  <p className="font-semibold">{deptName}</p>
                </div>
                <div>
                  <span className="text-[hsl(var(--muted-foreground))]">
                    Joined:
                  </span>
                  <p className="font-semibold">
                    {new Date(employee.joiningDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-[hsl(var(--muted-foreground))]">
                    Shift:
                  </span>
                  <p className="font-semibold">
                    {employee.shift.startTime} - {employee.shift.endTime}
                  </p>
                </div>
              </div>
              <div className="pt-3 print:hidden flex flex-wrap gap-2 justify-center sm:justify-start">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                >
                  <Printer className="h-3.5 w-3.5 mr-1.5" />
                  Print ID Card
                </Button>
                <a href="/api/employees/me/id-card" target="_blank" rel="noreferrer">
                  <Button type="button" variant="outline" size="sm">
                    <Download className="h-3.5 w-3.5 mr-1.5" />
                    Download PDF
                  </Button>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Editable Contact & Consent */}
        <Card>
          <CardHeader>
            <CardTitle>Contact & Privacy Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <Label>Phone Number</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <ProfilePhotoInput
                value={form.profilePhoto}
                onChange={(profilePhoto) =>
                  setForm((prev) => ({ ...prev, profilePhoto }))
                }
                onCommit={handlePhotoCommit}
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>City</Label>
                  <Input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Country</Label>
                  <Input
                    value={form.country}
                    onChange={(e) =>
                      setForm({ ...form, country: e.target.value })
                    }
                  />
                </div>
              </div>
              <label className="flex items-start gap-2.5 rounded-lg border border-[hsl(var(--border))] p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={form.locationConsentGranted}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      locationConsentGranted: e.target.checked,
                    })
                  }
                />
                <span>
                  <strong>GPS Check-In Location Consent:</strong> I consent to
                  recording my GPS coordinates during check-in and check-out
                  where legally permitted.
                </span>
              </label>

              <Button type="submit">
                <Save className="h-4 w-4 mr-1.5" />
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
