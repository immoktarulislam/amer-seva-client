import type { AttendanceReportFile } from "@/types";

export const DEC_2026_ATTENDANCE_REPORT: AttendanceReportFile = {
  id: "attendance-summary-2026-12-01_to_2026-12-05",
  title: "December 1–5, 2026 Attendance Summary",
  description:
    "Daily summary for all 36 project staff (Tue–Sat), including 6-hour Saturday duty and late tracking.",
  periodLabel: "Dec 1–5, 2026",
  fromDate: "2026-12-01",
  toDate: "2026-12-05",
  fileName: "attendance-summary-2026-12-01_to_2026-12-05.csv",
  href: "/reports/attendance-summary-2026-12-01_to_2026-12-05.csv",
  buttonLabel: "Dec 1–5 CSV",
  rowCount: 180,
  employeeCount: 36,
};

export const ATTENDANCE_REPORTS: AttendanceReportFile[] = [
  DEC_2026_ATTENDANCE_REPORT,
];
