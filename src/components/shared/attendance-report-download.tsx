import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AttendanceReportFile } from "@/types";

interface AttendanceReportDownloadProps {
  report: AttendanceReportFile;
  variant?: "button" | "card";
}

export function AttendanceReportDownload({
  report,
  variant = "button",
}: AttendanceReportDownloadProps) {
  if (variant === "card") {
    return (
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{report.title}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              {report.description}
            </p>
            <p className="text-[11px] mt-1 text-[hsl(var(--muted-foreground))]">
              {report.rowCount} rows · {report.employeeCount} employees · CSV
            </p>
          </div>
          <a href={report.href} download={report.fileName}>
            <Button size="sm" variant="outline">
              <Download className="h-4 w-4" />
              Download CSV
            </Button>
          </a>
        </CardContent>
      </Card>
    );
  }

  return (
    <a
      href={report.href}
      download={report.fileName}
      title={`${report.title} · ${report.rowCount} rows`}
    >
      <Button size="sm" variant="outline">
        <Download className="h-4 w-4" />
        {report.buttonLabel}
      </Button>
    </a>
  );
}
