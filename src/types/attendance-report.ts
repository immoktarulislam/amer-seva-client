export interface AttendanceReportFile {
  id: string;
  title: string;
  description: string;
  periodLabel: string;
  fromDate: string;
  toDate: string;
  fileName: string;
  href: string;
  buttonLabel: string;
  rowCount: number;
  employeeCount: number;
}
