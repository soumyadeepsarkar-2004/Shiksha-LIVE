/**
 * @module src/lib/streak.ts
 * @description Real calendar-day study streak and current Mon-Sun weekly activity tracker.
 */

export interface WeekDayStatus {
  label: string;
  dateKey: string;
  isActive: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export interface StudyStreakSummary {
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
  totalActiveDays: number;
  weekDays: WeekDayStatus[];
}

const WEEK_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/**
 * Formats a Date into YYYY-MM-DD in the given IANA timezone (defaults to Asia/Kolkata).
 */
export function toCalendarDateKey(date: Date, timeZone = "Asia/Kolkata"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Shifts a YYYY-MM-DD key by a signed number of calendar days using UTC noon arithmetic.
 */
function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

/**
 * Parses a YYYY-MM-DD key into epoch day integer for consecutive-day arithmetic.
 */
function toEpochDay(dateKey: string): number {
  const [year, month, day] = dateKey.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

/**
 * Computes consecutive daily streak, historical best streak, and Mon-Sun week activity
 * from completed lesson and assessment timestamps.
 */
export function computeStudyStreak(
  activityDates: Array<Date | null | undefined>,
  now: Date = new Date(),
  timeZone = "Asia/Kolkata"
): StudyStreakSummary {
  const activeSet = new Set<string>();
  for (const d of activityDates) {
    if (d instanceof Date && !Number.isNaN(d.getTime())) {
      activeSet.add(toCalendarDateKey(d, timeZone));
    }
  }

  const todayKey = toCalendarDateKey(now, timeZone);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const activeToday = activeSet.has(todayKey);

  // Compute current consecutive run ending today or yesterday
  let currentStreak = 0;
  let cursorKey = activeToday ? todayKey : activeSet.has(yesterdayKey) ? yesterdayKey : "";
  while (cursorKey && activeSet.has(cursorKey)) {
    currentStreak += 1;
    cursorKey = shiftDateKey(cursorKey, -1);
  }

  // Compute all-time longest consecutive run across sorted active epoch days
  const sortedDays = Array.from(activeSet).map(toEpochDay).sort((a, b) => a - b);
  let longestStreak = 0;
  let run = 0;
  for (let i = 0; i < sortedDays.length; i++) {
    if (i === 0 || sortedDays[i] === sortedDays[i - 1] + 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
  }

  // Build current Monday -> Sunday week status anchored to todayKey
  const [ty, tm, td] = todayKey.split("-").map(Number);
  const utcDay = new Date(Date.UTC(ty, tm - 1, td, 12, 0, 0)).getUTCDay(); // 0=Sun..6=Sat
  const offsetFromMonday = utcDay === 0 ? 6 : utcDay - 1;
  const mondayKey = shiftDateKey(todayKey, -offsetFromMonday);

  const weekDays: WeekDayStatus[] = WEEK_LABELS.map((label, idx) => {
    const dateKey = shiftDateKey(mondayKey, idx);
    return {
      label,
      dateKey,
      isActive: activeSet.has(dateKey),
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    };
  });

  return {
    currentStreak,
    longestStreak,
    activeToday,
    totalActiveDays: activeSet.size,
    weekDays,
  };
}
