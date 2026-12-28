import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const csvPath = resolve(
  scriptDir,
  "../public/reports/attendance-summary-2026-12-01_to_2026-12-05.csv"
);

const EXPECTED_HEADER = [
  "employeeCode",
  "employeeName",
  "department",
  "designation",
  "date",
  "day",
  "shiftName",
  "shiftStart",
  "shiftEnd",
  "checkIn",
  "checkOut",
  "workedMinutes",
  "workedHours",
  "status",
  "isLate",
  "lateMinutes",
  "earlyDepartureMinutes",
  "overtimeMinutes",
];

const EXPECTED_DATES = [
  ["2026-12-01", "Tue"],
  ["2026-12-02", "Wed"],
  ["2026-12-03", "Thu"],
  ["2026-12-04", "Fri"],
  ["2026-12-05", "Sat"],
];

const DESIGNER_CODES = new Set(["AP-1019", "AP-1020", "AP-1021", "AP-1022", "AP-1023"]);

let pass = 0;
let fail = 0;
function check(name, condition, detail = "") {
  if (condition) {
    pass += 1;
    console.log(`PASS  ${name}${detail ? ` -- ${detail}` : ""}`);
  } else {
    fail += 1;
    console.log(`FAIL  ${name}${detail ? ` -- ${detail}` : ""}`);
  }
}

function parseCsvLine(line) {
  const cells = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      cells.push(field);
      field = "";
    } else {
      field += ch;
    }
  }
  cells.push(field);
  return cells;
}

const raw = readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
const lines = raw.split(/\r?\n/).filter((line) => line.trim() !== "");
const header = parseCsvLine(lines[0]);
const records = lines.slice(1).map((line) => {
  const cells = parseCsvLine(line);
  return Object.fromEntries(header.map((key, index) => [key, cells[index] ?? ""]));
});

check(
  "CSV header has 18 expected columns",
  header.join(",") === EXPECTED_HEADER.join(","),
  header.length + " columns"
);
check("CSV has 180 daily rows (36 employees x 5 days)", records.length === 180, "rows=" + records.length);

const codes = [...new Set(records.map((r) => r.employeeCode))].sort();
const expectedCodes = Array.from({ length: 36 }, (_, i) => "AP-" + (1001 + i));
check(
  "all 36 employee codes AP-1001..AP-1036 are present",
  codes.join(",") === expectedCodes.join(","),
  codes[0] + ".." + codes[codes.length - 1]
);
check(
  "each employee has exactly one row per day",
  codes.every((code) =>
    EXPECTED_DATES.every(
      ([date]) =>
        records.filter((r) => r.employeeCode === code && r.date === date).length === 1
    )
  )
);

for (const [date, day] of EXPECTED_DATES) {
  const dayRows = records.filter((r) => r.date === date);
  check(
    `${date} (${day}) has 36 rows and correct day label`,
    dayRows.length === 36 && dayRows.every((r) => r.day === day),
    "rows=" + dayRows.length
  );
}

check("all rows are PRESENT", records.every((r) => r.status === "PRESENT"));
check(
  "no overtime is generated in Dec 1-5",
  records.every((r) => Number(r.overtimeMinutes) === 0)
);
check(
  "workedHours matches workedMinutes / 60",
  records.every((r) => r.workedHours === (Number(r.workedMinutes) / 60).toFixed(2))
);

const byKey = new Map(records.map((r) => [`${r.employeeCode}:${r.date}`, r]));

const amitLate = byKey.get("AP-1004:2026-12-02");
check(
  "Amit (AP-1004) is 35 minutes late on Wed Dec 2",
  amitLate?.checkIn === "10:35" &&
    amitLate?.checkOut === "18:02" &&
    amitLate?.workedMinutes === "447" &&
    amitLate?.isLate === "true" &&
    amitLate?.lateMinutes === "35",
  JSON.stringify(amitLate)
);

const sajahanSat = byKey.get("AP-1008:2026-12-05");
check(
  "Sajahan (AP-1008) is marked late for 5h30m Saturday duty on Dec 5",
  sajahanSat?.checkIn === "10:00" &&
    sajahanSat?.checkOut === "15:30" &&
    sajahanSat?.workedMinutes === "330" &&
    sajahanSat?.isLate === "true" &&
    sajahanSat?.lateMinutes === "30" &&
    sajahanSat?.earlyDepartureMinutes === "30",
  JSON.stringify(sajahanSat)
);

const otherLateRows = records.filter(
  (r) =>
    !(r.employeeCode === "AP-1004" && r.date === "2026-12-02") &&
    !(r.employeeCode === "AP-1008" && r.date === "2026-12-05") &&
    (r.isLate !== "false" || r.lateMinutes !== "0" || r.earlyDepartureMinutes !== "0")
);
check("all other rows are on time with no early departure", otherLateRows.length === 0, "unexpected=" + otherLateRows.length);

const weekdayRegular = records.filter(
  (r) =>
    r.day !== "Sat" &&
    !DESIGNER_CODES.has(r.employeeCode) &&
    !(r.employeeCode === "AP-1004" && r.date === "2026-12-02")
);
check(
  "weekday regular staff work 09:58-18:02 (484 minutes)",
  weekdayRegular.every(
    (r) => r.shiftStart === "10:00" && r.shiftEnd === "18:00" && r.checkIn === "09:58" && r.checkOut === "18:02" && r.workedMinutes === "484"
  )
);

const weekdayDesigners = records.filter(
  (r) => r.day !== "Sat" && DESIGNER_CODES.has(r.employeeCode)
);
check(
  "weekday designers work 10:58-19:02 on Designer Shift (484 minutes)",
  weekdayDesigners.every(
    (r) => r.shiftName === "Designer Shift" && r.shiftStart === "11:00" && r.shiftEnd === "19:00" && r.checkIn === "10:58" && r.checkOut === "19:02" && r.workedMinutes === "484"
  )
);

const saturdayRegular = records.filter(
  (r) => r.day === "Sat" && !DESIGNER_CODES.has(r.employeeCode) && r.employeeCode !== "AP-1008"
);
check(
  "Saturday regular staff work 6h04m (09:58-16:02, 364 minutes)",
  saturdayRegular.every(
    (r) => r.checkIn === "09:58" && r.checkOut === "16:02" && r.workedMinutes === "364" && r.isLate === "false"
  )
);

const saturdayDesigners = records.filter(
  (r) => r.day === "Sat" && DESIGNER_CODES.has(r.employeeCode)
);
check(
  "Saturday designers work 6h04m (10:58-17:02, 364 minutes)",
  saturdayDesigners.every(
    (r) => r.shiftName === "Designer Shift" && r.checkIn === "10:58" && r.checkOut === "17:02" && r.workedMinutes === "364" && r.isLate === "false"
  )
);

console.log(`RESULT ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
