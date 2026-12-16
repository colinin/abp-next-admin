export interface TimeSpanParts {
  days: number;
  hours: number;
  minutes: number;
  months: number;
  seconds: number;
  years: number;
}

const DAYS_PER_YEAR = 365;
const DAYS_PER_MONTH = 30;

// .NET TimeSpan has no calendar year/month unit. The editor maps a year to
// 365 days and a month to 30 days so the value remains a valid TimeSpan.
const TIME_SPAN_PATTERN =
  /^(-)?(?:(\d+)\.)?(\d{1,2}):(\d{2}):(\d{2})(?:\.(\d{1,7}))?$/;

export function parseTimeSpan(
  value?: null | string,
  includeYearMonth = true,
): TimeSpanParts {
  const match = TIME_SPAN_PATTERN.exec((value ?? '').trim());
  if (!match) {
    return createEmptyTimeSpan();
  }

  const totalDays = Number(match[2] ?? 0);
  if (!includeYearMonth) {
    return {
      days: totalDays,
      hours: Number(match[3] ?? 0),
      minutes: Number(match[4] ?? 0),
      months: 0,
      seconds: Number(match[5] ?? 0),
      years: 0,
    };
  }

  const years = Math.floor(totalDays / DAYS_PER_YEAR);
  const remainingAfterYears = totalDays % DAYS_PER_YEAR;

  if (remainingAfterYears <= 31) {
    return {
      days: remainingAfterYears,
      hours: Number(match[3] ?? 0),
      minutes: Number(match[4] ?? 0),
      months: 0,
      seconds: Number(match[5] ?? 0),
      years,
    };
  }

  const months = Math.min(12, Math.floor(remainingAfterYears / DAYS_PER_MONTH));
  const days = remainingAfterYears - months * DAYS_PER_MONTH;

  return {
    days,
    hours: Number(match[3] ?? 0),
    minutes: Number(match[4] ?? 0),
    months,
    seconds: Number(match[5] ?? 0),
    years,
  };
}

export function serializeTimeSpan(
  parts: Partial<TimeSpanParts>,
  includeYearMonth = true,
): string {
  const years = normalize(parts.years);
  const months = includeYearMonth ? Math.min(12, normalize(parts.months)) : 0;
  const days = Math.min(31, normalize(parts.days));
  const hours = Math.min(23, normalize(parts.hours));
  const minutes = Math.min(59, normalize(parts.minutes));
  const seconds = Math.min(59, normalize(parts.seconds));

  const totalDays = includeYearMonth
    ? years * DAYS_PER_YEAR + months * DAYS_PER_MONTH + days
    : days;
  const time = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return totalDays > 0 ? `${totalDays}.${time}` : time;
}

export function createEmptyTimeSpan(): TimeSpanParts {
  return {
    days: 0,
    hours: 0,
    minutes: 0,
    months: 0,
    seconds: 0,
    years: 0,
  };
}

function normalize(value?: null | number): number {
  if (!Number.isFinite(value) || !value || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
