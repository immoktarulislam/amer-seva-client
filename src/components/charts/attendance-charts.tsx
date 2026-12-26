"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AttendanceTrendChart({
  data,
}: {
  data: Array<{
    _id: string;
    present: number;
    late: number;
    absent: number;
    onLeave: number;
  }>;
}) {
  const formatted = data.map((d) => ({
    date: d._id.slice(5),
    Present: d.present,
    Late: d.late,
    Absent: d.absent,
    "On Leave": d.onLeave,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Analytics (Last 14 Days)</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {formatted.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-[hsl(var(--muted-foreground))]">
            No attendance trend data recorded yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formatted}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Present" fill="#0F294A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Late" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Absent" fill="#EF4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="On Leave" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export function DepartmentStatsChart({
  data,
}: {
  data: Array<{ name: string; code: string; employeeCount: number }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Department Headcount</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-[hsl(var(--muted-foreground))]">
            No department statistics available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis type="number" allowDecimals={false} fontSize={12} />
              <YAxis dataKey="name" type="category" width={120} fontSize={12} />
              <Tooltip />
              <Bar dataKey="employeeCount" name="Employees" fill="#1E40AF" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
