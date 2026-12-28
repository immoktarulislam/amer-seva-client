"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, IdCard, Lock, Save } from "lucide-react";
import { toast } from "sonner";
import { ErrorState, LoadingSkeleton } from "@/components/shared/states";
import { ProfilePhotoInput } from "@/components/shared/profile-photo-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label, Select } from "@/components/ui/label";
import { apiFetch } from "@/lib/api-client";
import type { Department, Employee, SalaryStructure } from "@/types";

export default function AdminEmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const employeeId = params.id;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    biometricId: "",
    phone: "",
    profilePhoto: "",
    designation: "",
    departmentId: "",
    employmentStatus: "ACTIVE",
    startTime: "10:00",
    endTime: "18:00",
    workingHoursPerDay: 8,
  });

  const [salaryForm, setSalaryForm] = useState({
    basicMonthlySalary: 0,
    allowanceTitle: "Transport Allowance",
    allowanceAmount: 0,
    deductionTitle: "Income Tax",
    deductionAmount: 0,
    overtimeRatePerHour: "",
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    routingOrIfsc: "",
    paymentMethod: "BANK_TRANSFER",
  });

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [empRes, deptRes, salRes] = await Promise.all([
        apiFetch<Employee>(`/api/employees/${employeeId}`),
        apiFetch<Department[]>("/api/departments"),
        apiFetch<{ salaryStructure: SalaryStructure | null }>(
          `/api/salary-structures/employee/${employeeId}`
        ),
      ]);

      const emp = empRes.data;
      setEmployee(emp);
      setDepartments(deptRes.data);
      setProfileForm({
        fullName: emp.fullName,
        biometricId: emp.biometricId ?? "",
        phone: emp.phone,
        profilePhoto: emp.profilePhoto ?? "",
        designation: emp.designation,
        departmentId:
          typeof emp.departmentId === "object"
            ? emp.departmentId._id
            : emp.departmentId,
        employmentStatus: emp.employmentStatus,
        startTime: emp.shift.startTime,
        endTime: emp.shift.endTime,
        workingHoursPerDay: emp.shift.workingHoursPerDay,
      });

      const s = salRes.data.salaryStructure;
      if (s) {
        setSalaryForm({
          basicMonthlySalary: s.basicMonthlySalary,
          allowanceTitle: s.allowances[0]?.title ?? "Allowance",
          allowanceAmount: s.allowances.reduce((a, b) => a + b.amount, 0),
          deductionTitle: s.fixedDeductions[0]?.title ?? "Fixed Deduction",
          deductionAmount: s.fixedDeductions.reduce((a, b) => a + b.amount, 0),
          overtimeRatePerHour:
            s.overtimeRatePerHour !== undefined
              ? String(s.overtimeRatePerHour)
              : "",
          bankName: s.bankInfo?.bankName ?? "",
          accountHolderName: s.bankInfo?.accountHolderName ?? emp.fullName,
          accountNumber: s.bankInfo?.accountNumber ?? "",
          routingOrIfsc: s.bankInfo?.routingOrIfsc ?? "",
          paymentMethod: s.bankInfo?.paymentMethod ?? "BANK_TRANSFER",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employee");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch(`/api/employees/${employeeId}`, {
        method: "PATCH",
        body: JSON.stringify({
          fullName: profileForm.fullName,
          biometricId: profileForm.biometricId.trim(),
          phone: profileForm.phone,
          profilePhoto: profileForm.profilePhoto,
          designation: profileForm.designation,
          departmentId: profileForm.departmentId,
          employmentStatus: profileForm.employmentStatus,
          shift: {
            name: employee?.shift.name || "General Shift",
            startTime: profileForm.startTime,
            endTime: profileForm.endTime,
            workingHoursPerDay: Number(profileForm.workingHoursPerDay),
          },
        }),
      });
      toast.success("Employee profile updated");
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function saveSalaryStructure(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch(`/api/salary-structures/employee/${employeeId}`, {
        method: "PUT",
        body: JSON.stringify({
          basicMonthlySalary: Number(salaryForm.basicMonthlySalary),
          allowances:
            Number(salaryForm.allowanceAmount) > 0
              ? [
                  {
                    title: salaryForm.allowanceTitle || "Allowance",
                    amount: Number(salaryForm.allowanceAmount),
                  },
                ]
              : [],
          fixedDeductions:
            Number(salaryForm.deductionAmount) > 0
              ? [
                  {
                    title: salaryForm.deductionTitle || "Fixed Deduction",
                    amount: Number(salaryForm.deductionAmount),
                  },
                ]
              : [],
          overtimeRatePerHour: salaryForm.overtimeRatePerHour
            ? Number(salaryForm.overtimeRatePerHour)
            : undefined,
          bankInfo: {
            bankName: salaryForm.bankName,
            accountHolderName: salaryForm.accountHolderName,
            accountNumber: salaryForm.accountNumber,
            routingOrIfsc: salaryForm.routingOrIfsc,
            paymentMethod: salaryForm.paymentMethod,
          },
        }),
      });
      toast.success("Salary structure & bank info updated (audit logged)");
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save salary");
    }
  }

  if (loading) return <LoadingSkeleton rows={5} />;
  if (error || !employee) {
    return <ErrorState message={error || "Not found"} onRetry={loadAll} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">{employee.fullName}</h2>
              <Badge variant="outline">{employee.employeeCode}</Badge>
            </div>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              {employee.email} · Joined{" "}
              {new Date(employee.joiningDate).toLocaleDateString()}
            </p>
          </div>
        </div>
        <a
          href={`/api/employees/${employeeId}/id-card`}
          target="_blank"
          rel="noreferrer"
        >
          <Button variant="outline" size="sm">
            <IdCard className="h-4 w-4 mr-1.5" />
            Download ID Card
          </Button>
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Employment & Shift Profile</CardTitle>
            <CardDescription>
              Update role details, assigned shift, and status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <ProfilePhotoInput
                  value={profileForm.profilePhoto}
                  onChange={(profilePhoto) =>
                    setProfileForm((prev) => ({ ...prev, profilePhoto }))
                  }
                  compact
                />
              </div>
              <div className="space-y-1">
                <Label>Full Name</Label>
                <Input
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, fullName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Biometric ID</Label>
                <Input
                  placeholder="e.g. BIO-1010"
                  value={profileForm.biometricId}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      biometricId: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Department</Label>
                <Select
                  value={profileForm.departmentId}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      departmentId: e.target.value,
                    })
                  }
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Designation</Label>
                <Input
                  value={profileForm.designation}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      designation: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Employment Status</Label>
                <Select
                  value={profileForm.employmentStatus}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      employmentStatus: e.target.value,
                    })
                  }
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="PROBATION">PROBATION</option>
                  <option value="ON_LEAVE">ON_LEAVE</option>
                  <option value="RESIGNED">RESIGNED</option>
                  <option value="TERMINATED">TERMINATED</option>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Working Hours / Day</Label>
                <Input
                  type="number"
                  value={profileForm.workingHoursPerDay}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      workingHoursPerDay: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Shift Start</Label>
                <Input
                  type="time"
                  value={profileForm.startTime}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, startTime: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Shift End</Label>
                <Input
                  type="time"
                  value={profileForm.endTime}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, endTime: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2 flex justify-end pt-2">
                <Button type="submit">
                  <Save className="h-4 w-4 mr-1.5" />
                  Save Profile
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-amber-600" />
              Salary Structure & Bank Info (Admin Restricted)
            </CardTitle>
            <CardDescription>
              Protected by server RBAC and recorded in Audit Logs on change
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={saveSalaryStructure}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1">
                <Label>Basic Monthly Salary</Label>
                <Input
                  type="number"
                  min="0"
                  required
                  value={salaryForm.basicMonthlySalary}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      basicMonthlySalary: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Overtime Hourly Override (optional)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Auto from basic salary"
                  value={salaryForm.overtimeRatePerHour}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      overtimeRatePerHour: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Allowance Title</Label>
                <Input
                  value={salaryForm.allowanceTitle}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      allowanceTitle: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Allowance Amount</Label>
                <Input
                  type="number"
                  min="0"
                  value={salaryForm.allowanceAmount}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      allowanceAmount: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Fixed Deduction Title</Label>
                <Input
                  value={salaryForm.deductionTitle}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      deductionTitle: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Fixed Deduction Amount</Label>
                <Input
                  type="number"
                  min="0"
                  value={salaryForm.deductionAmount}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      deductionAmount: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div className="space-y-1">
                <Label>Bank Name</Label>
                <Input
                  value={salaryForm.bankName}
                  onChange={(e) =>
                    setSalaryForm({ ...salaryForm, bankName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Account Holder Name</Label>
                <Input
                  value={salaryForm.accountHolderName}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      accountHolderName: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Account Number</Label>
                <Input
                  value={salaryForm.accountNumber}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      accountNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Routing / IFSC</Label>
                <Input
                  value={salaryForm.routingOrIfsc}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      routingOrIfsc: e.target.value,
                    })
                  }
                />
              </div>

              <div className="sm:col-span-2 flex justify-end pt-2">
                <Button type="submit">
                  <Save className="h-4 w-4 mr-1.5" />
                  Update Compensation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
