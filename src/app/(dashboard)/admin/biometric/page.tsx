"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Fingerprint,
  History,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api-client";

interface ImportError {
  row: number;
  type: "INVALID" | "UNMATCHED" | "DUPLICATE";
  message: string;
}

interface ImportSummary {
  importId: string;
  fileName: string;
  totalRows: number;
  importedRows: number;
  duplicateRows: number;
  invalidRows: number;
  unmatchedRows: number;
  attendanceUpdated: number;
  errors: ImportError[];
}

interface ImportHistoryItem {
  _id: string;
  fileName: string;
  uploadedBy: string;
  totalRows: number;
  importedRows: number;
  duplicateRows: number;
  invalidRows: number;
  unmatchedRows: number;
  attendanceUpdated: number;
  rowErrors?: ImportError[];
  createdAt: string;
}

const MAX_FILE_BYTES = 1_500_000;

export default function AdminBiometricPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportSummary | null>(null);

  const [history, setHistory] = useState<ImportHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      const res = await apiFetch<ImportHistoryItem[]>("/api/biometric/imports");
      setHistory(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load import history");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function readFile(file: File) {
    if (!/\.(csv|txt)$/i.test(file.name)) {
      toast.error("Please choose a .csv file exported from the biometric device");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("File is too large. Maximum size is ~1.5 MB (3000 rows)");
      return;
    }
    const text = await file.text();
    if (!text.trim()) {
      toast.error("The selected file is empty");
      return;
    }
    setCsv(text);
    setFileName(file.name);
    setResult(null);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) readFile(file);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
  }

  async function handleImport() {
    if (!csv.trim()) {
      toast.error("Choose a CSV file or paste CSV content first");
      return;
    }
    setImporting(true);
    try {
      const res = await apiFetch<ImportSummary>("/api/biometric/import", {
        method: "POST",
        body: JSON.stringify({ csv, fileName: fileName || "pasted-punches.csv" }),
      });
      setResult(res.data);
      toast.success(
        `Imported ${res.data.importedRows} punch(es) · attendance updated for ${res.data.attendanceUpdated} day(s)`
      );
      loadHistory();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  }

  function handleClear() {
    setCsv("");
    setFileName("");
    setResult(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Fingerprint className="h-6 w-6 text-[#0F294A] dark:text-blue-400" />
            Biometric CSV Import
          </h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Upload punch logs from the biometric device. Rows are validated, matched
            to employees by biometric ID, and imported without duplicates.
          </p>
        </div>
        <a href="/api/biometric/template" target="_blank" rel="noreferrer">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1.5" />
            Download CSV Template
          </Button>
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Upload Punch File</CardTitle>
            <CardDescription>
              Expected columns: <code>biometricId, date, time, punchType</code> —
              date as <code>YYYY-MM-DD</code>, time as <code>HH:mm</code> (24h),{" "}
              <code>punchType</code> is <code>IN</code> or <code>OUT</code>. Common
              header aliases such as <code>Employee Code</code> or{" "}
              <code>Punch Time</code> are accepted. If the punch type column is
              omitted, punches are paired chronologically as IN, OUT, IN, OUT…
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30"
                  : "border-[hsl(var(--border))]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt,text/csv"
                className="hidden"
                onChange={handleFileInput}
              />
              <div className="mx-auto mb-3 h-11 w-11 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center">
                <Upload className="h-5 w-5 text-[#0F294A] dark:text-blue-300" />
              </div>
              <p className="text-sm font-medium">
                Drag &amp; drop your biometric CSV here
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                or choose a file from your computer (max ~1.5 MB / 3000 rows)
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileText className="h-3.5 w-3.5 mr-1.5" />
                Choose CSV File
              </Button>
            </div>

            {fileName && (
              <div className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] px-3 py-2 text-xs">
                <span className="font-medium truncate">{fileName}</span>
                <span className="text-[hsl(var(--muted-foreground))] ml-3 shrink-0">
                  {csv.split(/\r?\n/).filter((l) => l.trim()).length} line(s)
                </span>
              </div>
            )}

            <details className="text-xs">
              <summary className="cursor-pointer font-medium select-none">
                Or paste CSV content manually
              </summary>
              <textarea
                value={csv}
                onChange={(e) => {
                  setCsv(e.target.value);
                  if (!fileName) setFileName("pasted-punches.csv");
                  setResult(null);
                }}
                rows={6}
                spellCheck={false}
                placeholder={"biometricId,date,time,punchType\nBIO-1001,2026-12-01,09:02,IN\nBIO-1001,2026-12-01,18:10,OUT"}
                className="mt-2 w-full rounded-lg border border-[hsl(var(--border))] bg-transparent p-3 font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </details>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                disabled={importing || !csv}
              >
                Clear
              </Button>
              <Button type="button" onClick={handleImport} disabled={importing || !csv}>
                <Upload className="h-4 w-4 mr-1.5" />
                {importing ? "Importing..." : "Validate & Import Punches"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[hsl(var(--muted-foreground))]">
            <p>
              <strong className="text-[hsl(var(--foreground))]">1. Validate</strong> —
              every row is checked for a valid date, time and punch type.
            </p>
            <p>
              <strong className="text-[hsl(var(--foreground))]">2. Match</strong> —{" "}
              <code>biometricId</code> is matched against the employee&apos;s Biometric
              ID (employee code is also accepted). Unmatched IDs are reported, not
              imported.
            </p>
            <p>
              <strong className="text-[hsl(var(--foreground))]">3. De-duplicate</strong>{" "}
              — the same biometric ID, date, time and punch type is never imported
              twice, even if the file is uploaded again.
            </p>
            <p>
              <strong className="text-[hsl(var(--foreground))]">4. Attendance</strong>{" "}
              — for each affected day, the earliest IN becomes check-in and the latest
              OUT becomes check-out. Late minutes, working hours and overtime are
              recalculated automatically using company settings.
            </p>
          </CardContent>
        </Card>
      </div>

      {result && <ImportResultCard result={result} />}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            Recent Import History
          </CardTitle>
          <CardDescription>
            Every import is audit logged and stored for traceability
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {historyLoading ? (
            <p className="p-6 text-xs text-[hsl(var(--muted-foreground))]">
              Loading history...
            </p>
          ) : history.length === 0 ? (
            <p className="p-6 text-xs text-[hsl(var(--muted-foreground))]">
              No biometric CSV files have been imported yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Imported At</TableHead>
                  <TableHead>File</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Imported</TableHead>
                  <TableHead className="text-right">Duplicates</TableHead>
                  <TableHead className="text-right">Invalid</TableHead>
                  <TableHead className="text-right">Unmatched</TableHead>
                  <TableHead className="text-right">Days Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell className="text-xs whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {item.fileName}
                    </TableCell>
                    <TableCell className="text-right text-xs">{item.totalRows}</TableCell>
                    <TableCell className="text-right text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {item.importedRows}
                    </TableCell>
                    <TableCell className="text-right text-xs">{item.duplicateRows}</TableCell>
                    <TableCell className="text-right text-xs">
                      {item.invalidRows}
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {item.unmatchedRows}
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {item.attendanceUpdated}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ImportResultCard({ result }: { result: ImportSummary }) {
  const stats: Array<{ label: string; value: number; tone: string }> = [
    {
      label: "Punches Imported",
      value: result.importedRows,
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    { label: "Duplicates Skipped", value: result.duplicateRows, tone: "" },
    {
      label: "Invalid Rows",
      value: result.invalidRows,
      tone: result.invalidRows > 0 ? "text-red-700 dark:text-red-400" : "",
    },
    {
      label: "Unmatched IDs",
      value: result.unmatchedRows,
      tone: result.unmatchedRows > 0 ? "text-amber-700 dark:text-amber-400" : "",
    },
    { label: "Attendance Days Updated", value: result.attendanceUpdated, tone: "" },
    { label: "Total Rows", value: result.totalRows, tone: "" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Import Result — {result.fileName}
        </CardTitle>
        <CardDescription>
          Punches were processed and daily attendance was rebuilt for affected
          employee days.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[hsl(var(--border))] p-3"
            >
              <p className={`text-xl font-bold ${stat.tone}`}>{stat.value}</p>
              <p className="text-[11px] text-[hsl(var(--muted-foreground))] mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {result.errors.length > 0 && (
          <div>
            <p className="text-sm font-semibold mb-2">
              Row Details ({result.errors.length}
              {result.errors.length >= 100 ? "+" : ""})
            </p>
            <div className="max-h-72 overflow-y-auto rounded-lg border border-[hsl(var(--border))]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Row</TableHead>
                    <TableHead className="w-32">Type</TableHead>
                    <TableHead>Message</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.errors.map((err, index) => (
                    <TableRow key={`${err.row}-${err.type}-${index}`}>
                      <TableCell className="text-xs font-mono">{err.row}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            err.type === "INVALID"
                              ? "destructive"
                              : err.type === "UNMATCHED"
                              ? "warning"
                              : "secondary"
                          }
                        >
                          {err.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{err.message}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
