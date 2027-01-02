"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Plus, Search, User } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/shared/states";
import { ProfilePhotoInput } from "@/components/shared/profile-photo-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label, Select } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api-client";
import type { Department, Employee, PaginationMeta } from "@/types";

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    employeeCode: "",
    biometricId: "",
    fullName: "",
    profilePhoto: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    phone: "",
    designation: "",
    departmentId: "",
    joiningDate: new Date().toISOString().slice(0, 10),
    employmentStatus: "ACTIVE",
    shiftName: "General Shift",
    startTime: "10:00",
    endTime: "18:00",
    workingHoursPerDay: 8,
    basicMonthlySalary: 3500,
    bankName: "",
    accountNumber: "",
  });

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "15" });
      if (search.trim()) qs.set("search", search.trim());
      if (departmentId) qs.set("departmentId", departmentId);
      if (status) qs.set("status", status);

      const [empRes, deptRes] = await Promise.all([
        apiFetch<Employee[]>(`/api/employees?${qs.toString()}`),
        apiFetch<Department[]>("/api/departments"),
      ]);
      setEmployees(empRes.data);
      setMeta(empRes.meta ?? null);
      setDepartments(deptRes.data);
      if (!form.departmentId && deptRes.data[0]) {
        setForm((prev) => ({ ...prev, departmentId: deptRes.data[0]!._id }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, departmentId, status]);

  async function handleCreateEmployee(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const useDesignerDefault =
        /designer/i.test(form.designation) &&
        form.shiftName === "General Shift" &&
        form.startTime === "10:00" &&
        form.endTime === "18:00";
      await apiFetch("/api/employees", {
        method: "POST",
        body: JSON.stringify({
          employeeCode: form.employeeCode || undefined,
          biometricId: form.biometricId || undefined,
          fullName: form.fullName,
          profilePhoto: form.profilePhoto || undefined,
          email: form.email,
          password: form.password || undefined,
          role: form.role,
          phone: form.phone,
          designation: form.designation,
          departmentId: form.departmentId,
          joiningDate: form.joiningDate,
          employmentStatus: form.employmentStatus,
          shift: useDesignerDefault
            ? undefined
            : {
                name: form.shiftName,
                startTime: form.startTime,
                endTime: form.endTime,
                workingHoursPerDay: Number(form.workingHoursPerDay),
              },
          basicMonthlySalary: Number(form.basicMonthlySalary),
          bankInfo: {
            bankName: form.bankName || undefined,
            accountHolderName: form.fullName,
            accountNumber: form.accountNumber || undefined,
            paymentMethod: "BANK_TRANSFER",
          },
        }),
      });
      toast.success("Employee created successfully");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Creation failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Employees</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Manage workforce profiles, shifts, departments, and restricted salary structures
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/api/employees/export" target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1.5" />
              Export CSV
            </Button>
          </a>
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2 flex gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-[hsl(var(--muted-foreground))]" />
              <Input
                placeholder="Search name, ID, email, designation..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setPage(1);
                    loadData();
                  }
                }}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setPage(1);
                loadData();
              }}
            >
              Search
            </Button>
          </div>

          <Select
            value={departmentId}
            onChange={(e) => {
              setPage(1);
              setDepartmentId(e.target.value);
            }}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </Select>

          <Select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PROBATION">Probation</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="RESIGNED">Resigned</option>
            <option value="TERMINATED">Terminated</option>
          </Select>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : employees.length === 0 ? (
        <EmptyState
          title="No employees found"
          description="Try clearing your filters or add a new employee."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((emp) => {
                const deptName =
                  typeof emp.departmentId === "object"
                    ? emp.departmentId?.name
                    : "—";
                return (
                  <TableRow key={emp._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-[#0F294A] dark:text-blue-300 font-semibold text-xs overflow-hidden">
                          {emp.profilePhoto ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={emp.profilePhoto}
                              alt={emp.fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{emp.fullName}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">
                            {emp.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <p>{emp.employeeCode}</p>
                      {emp.biometricId && (
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
                          {emp.biometricId}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>{deptName}</TableCell>
                    <TableCell>{emp.designation}</TableCell>
                    <TableCell className="text-xs">
                      {emp.shift.startTime} - {emp.shift.endTime}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          emp.employmentStatus === "ACTIVE"
                            ? "success"
                            : emp.employmentStatus === "TERMINATED"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {emp.employmentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/admin/employees/${emp._id}`}>
                        <Button variant="outline" size="sm">
                          Manage
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-[hsl(var(--border))] text-xs">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} employees)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Add New Employee"
        description="Creates an employee profile, login account, and initial salary structure."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleCreateEmployee} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ProfilePhotoInput
              value={form.profilePhoto}
              onChange={(profilePhoto) =>
                setForm((prev) => ({ ...prev, profilePhoto }))
              }
              compact
            />
          </div>
          <div className="space-y-1">
            <Label>Full Name *</Label>
            <Input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Employee ID (auto if blank)</Label>
            <Input
              placeholder="e.g. AP-1010"
              value={form.employeeCode}
              onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Biometric ID (optional)</Label>
            <Input
              placeholder="e.g. BIO-1010"
              value={form.biometricId}
              onChange={(e) => setForm({ ...form, biometricId: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Work Email *</Label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Initial Password (min 8 chars)</Label>
            <PasswordInput
              placeholder="Auto-generated if blank"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Phone *</Label>
            <Input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Role</Label>
            <Select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="HR_ADMIN">HR Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Department *</Label>
            <Select
              required
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            >
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Designation *</Label>
            <Input
              required
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Joining Date *</Label>
            <Input
              type="date"
              required
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Basic Monthly Salary *</Label>
            <Input
              type="number"
              min="0"
              required
              value={form.basicMonthlySalary}
              onChange={(e) =>
                setForm({ ...form, basicMonthlySalary: Number(e.target.value) })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Shift Start</Label>
            <Input
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Shift End</Label>
            <Input
              type="time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Bank Name (Admin Restricted)</Label>
            <Input
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Bank Account Number</Label>
            <Input
              value={form.accountNumber}
              onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Employee"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
