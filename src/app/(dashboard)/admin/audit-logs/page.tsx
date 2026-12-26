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
import { apiFetch } from "@/lib/api-client";

interface AuditLogEntry {
  _id: string;
  actorUserId: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  targetEmployeeId?: { employeeCode?: string; fullName?: string } | null;
  newValue?: Record<string, unknown>;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AuditLogEntry[]>("/api/audit-logs?limit=50")
      .then((res) => setLogs(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Security Audit Logs</h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Immutable record of salary, payroll, attendance, and policy changes
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit events yet"
          description="Sensitive administrative mutations will be logged here."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Actor Role</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Target Employee</TableHead>
                <TableHead>Changes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell className="text-xs whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{log.action}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">{log.actorRole}</TableCell>
                  <TableCell className="text-xs">{log.resourceType}</TableCell>
                  <TableCell className="text-xs">
                    {log.targetEmployeeId
                      ? `${log.targetEmployeeId.fullName} (${log.targetEmployeeId.employeeCode})`
                      : "—"}
                  </TableCell>
                  <TableCell className="text-xs font-mono max-w-xs truncate">
                    {log.newValue ? JSON.stringify(log.newValue) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
