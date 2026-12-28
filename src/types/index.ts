export type UserRole = "SUPER_ADMIN" | "HR_ADMIN" | "EMPLOYEE";

export type EmploymentStatus =
  | "ACTIVE"
  | "PROBATION"
  | "ON_LEAVE"
  | "RESIGNED"
  | "TERMINATED";

export type AttendanceStatus =
  | "PRESENT"
  | "HALF_DAY"
  | "ABSENT"
  | "ON_LEAVE"
  | "HOLIDAY"
  | "WEEKLY_OFF";

export type PayrollMethod = "PRESENT_DAY" | "LATE_DEDUCTION";

export interface Department {
  _id: string;
  name: string;
  code: string;
  description?: string;
  employeeCount?: number;
  isActive: boolean;
}

export interface Employee {
  _id: string;
  userId?: string;
  employeeCode: string;
  biometricId?: string;
  fullName: string;
  profilePhoto?: string;
  email: string;
  phone: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  designation: string;
  departmentId: Department | string;
  joiningDate: string;
  employmentStatus: EmploymentStatus;
  shift: {
    name: string;
    startTime: string;
    endTime: string;
    workingHoursPerDay: number;
  };
  weeklyOffDays: number[];
  locationConsent?: {
    granted: boolean;
    grantedAt?: string;
  };
}

export interface SalaryComponent {
  title: string;
  amount: number;
}

export interface SalaryStructure {
  _id: string;
  employeeId: string;
  basicMonthlySalary: number;
  allowances: SalaryComponent[];
  fixedDeductions: SalaryComponent[];
  overtimeRatePerHour?: number;
  bankInfo?: {
    bankName?: string;
    accountHolderName?: string;
    accountNumber?: string;
    accountNumberMasked?: string;
    routingOrIfsc?: string;
    paymentMethod: "BANK_TRANSFER" | "CASH" | "CHEQUE";
  };
  effectiveFrom: string;
}

export interface AttendanceRecord {
  _id: string;
  employeeId: Employee | string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  checkInLocation?: {
    lat: number;
    lng: number;
    accuracy?: number;
    address?: string;
    consentVerified: boolean;
  };
  checkOutLocation?: {
    lat: number;
    lng: number;
    accuracy?: number;
    address?: string;
    consentVerified: boolean;
  };
  totalWorkingMinutes: number;
  lateMinutes: number;
  earlyDepartureMinutes: number;
  overtimeMinutes: number;
  isLate: boolean;
  status: AttendanceStatus;
  correction?: {
    status: "NONE" | "PENDING" | "APPROVED" | "REJECTED";
    requestedCheckIn?: string;
    requestedCheckOut?: string;
    reason?: string;
    reviewNote?: string;
  };
  notes?: string;
}

export interface OvertimeRecord {
  _id: string;
  employeeId: Employee | string;
  date: string;
  calculatedMinutes: number;
  approvedMinutes: number;
  hourlyRateSnapshot: number;
  rateMultiplier: number;
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote?: string;
}

export interface PayrollRecord {
  _id: string;
  employeeId: Employee | string;
  month: number;
  year: number;
  calculationMethod: PayrollMethod;
  salarySnapshot: {
    basicMonthlySalary: number;
    salaryDivisor: number;
    dailyRate: number;
    allowancesBreakdown: SalaryComponent[];
    fixedDeductionsBreakdown: SalaryComponent[];
  };
  attendanceSummary: {
    totalCalendarDays: number;
    workingDays: number;
    presentDays: number;
    halfDays: number;
    absentDays: number;
    paidLeaveDays: number;
    unpaidLeaveDays: number;
    holidayDays: number;
    weeklyOffDays: number;
    payableDays: number;
    lateCount: number;
    totalLateMinutes: number;
  };
  earnings: {
    attendanceSalary: number;
    overtimeHours: number;
    overtimePay: number;
    allowancesTotal: number;
    bonusesTotal: number;
    grossEarnings: number;
  };
  deductions: {
    lateDeductions: number;
    absenceDeductions: number;
    fixedDeductions: number;
    otherDeductionsTotal: number;
    totalDeductions: number;
  };
  bonuses: SalaryComponent[];
  otherDeductions: SalaryComponent[];
  netSalary: number;
  approvalStatus: "DRAFT" | "APPROVED";
  paymentStatus: "PENDING" | "PAID";
  paymentReference?: string;
  paidAt?: string;
}

export interface HolidayItem {
  _id: string;
  name: string;
  date: string;
  year: number;
  type: "NATIONAL" | "COMPANY" | "OPTIONAL";
  isPaid: boolean;
  description?: string;
}

export interface LeaveRequestItem {
  _id: string;
  employeeId: Employee | string;
  leaveType: "CASUAL" | "SICK" | "ANNUAL" | "UNPAID" | "OPTIONAL_HOLIDAY";
  startDate: string;
  endDate: string;
  totalDays: number;
  isHalfDay: boolean;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  reviewNote?: string;
  createdAt: string;
}

export interface AnnouncementItem {
  _id: string;
  title: string;
  content: string;
  priority: "NORMAL" | "IMPORTANT" | "URGENT";
  isPinned: boolean;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface WeatherData {
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windSpeedKmh: number;
  condition: string;
  city: string;
  country: string;
  updatedAt: string;
  provider: string;
}

export interface CompanySettingsData {
  _id: string;
  companyName: string;
  timezone: string;
  currency: string;
  location: {
    address: string;
    city: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  defaultShift: {
    startTime: string;
    endTime: string;
    workingHoursPerDay: number;
    weeklyOffDays: number[];
  };
  attendancePolicy: {
    gracePeriodMinutes: number;
    halfDayThresholdMinutes: number;
    enableLocationCapture: boolean;
  };
  overtimePolicy: {
    enabled: boolean;
    minOvertimeMinutes: number;
    defaultMultiplier: number;
    requireAdminApproval: boolean;
  };
  payrollPolicy: {
    defaultMethod: PayrollMethod;
    salaryDivisorMode: "FIXED_30" | "CALENDAR_DAYS" | "WORKING_DAYS";
    fixedDivisor: number;
    lateDeductionMode:
      | "FIXED_PER_LATE"
      | "PER_MINUTE"
      | "LATE_THRESHOLD_HALF_DAY";
    latePenaltyAmount: number;
    lateCountForHalfDay: number;
    deductForAbsence: boolean;
  };
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export * from "./attendance-report";
