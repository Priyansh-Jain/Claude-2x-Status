import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

const ET_ZONE = "America/New_York";
const PT_ZONE = "America/Los_Angeles";
const PEAK_START_HOUR = 8; // 8 AM ET
const PEAK_END_HOUR = 14; // 2 PM ET (14:00)
const PROMO_START = "2026-03-13";
const PROMO_END = "2026-03-27";

export interface StatusInfo {
  isActive: boolean; // true = 2x active (YES), false = peak hours (NO)
  isPromoValid: boolean;
  countdownSeconds: number;
  localTime: string;
  etTime: string;
  timezone: string;
  nextTransitionLabel: string;
  // Timeline bar data
  dayName: string;
  isWeekend: boolean;
  peakStartLocal: string; // e.g. "5:30 PM"
  peakEndLocal: string; // e.g. "11:30 PM"
  peakStartPercent: number; // position on 24h bar (0-100)
  peakEndPercent: number;
  currentPositionPercent: number; // current time on 24h bar
}

/**
 * Determines if the current ET time falls within peak hours (8 AM - 2 PM, Mon-Fri).
 */
function isPeakTime(nowET: dayjs.Dayjs): boolean {
  const day = nowET.day(); // 0=Sun, 6=Sat
  if (day === 0 || day === 6) return false; // Weekends are always off-peak
  const hour = nowET.hour();
  return hour >= PEAK_START_HOUR && hour < PEAK_END_HOUR;
}

/**
 * Calculate seconds until the next state transition.
 */
function getCountdown(nowET: dayjs.Dayjs, isPeak: boolean): number {
  const day = nowET.day();

  if (isPeak) {
    // Currently peak → countdown to 2 PM ET today
    const endOfPeak = nowET.startOf("day").hour(PEAK_END_HOUR);
    return endOfPeak.diff(nowET, "second");
  }

  // Currently off-peak → countdown to next 8 AM ET weekday
  const hour = nowET.hour();

  if (day === 0) {
    // Sunday → next peak is Monday 8 AM
    const monday = nowET.add(1, "day").startOf("day").hour(PEAK_START_HOUR);
    return monday.diff(nowET, "second");
  }

  if (day === 6) {
    // Saturday → next peak is Monday 8 AM
    const monday = nowET.add(2, "day").startOf("day").hour(PEAK_START_HOUR);
    return monday.diff(nowET, "second");
  }

  if (day === 5 && hour >= PEAK_END_HOUR) {
    // Friday after 2 PM → next peak is Monday 8 AM
    const monday = nowET.add(3, "day").startOf("day").hour(PEAK_START_HOUR);
    return monday.diff(nowET, "second");
  }

  if (hour < PEAK_START_HOUR) {
    // Before 8 AM on a weekday → next peak is today at 8 AM
    const startOfPeak = nowET.startOf("day").hour(PEAK_START_HOUR);
    return startOfPeak.diff(nowET, "second");
  }

  // After 2 PM on weekday (Mon-Thu) → next peak is tomorrow 8 AM
  const tomorrow = nowET.add(1, "day").startOf("day").hour(PEAK_START_HOUR);
  return tomorrow.diff(nowET, "second");
}

/**
 * Convert an ET hour to the user's local time and return the local hour as a
 * fraction of 24 hours (for bar positioning) and a formatted time string.
 */
function etHourToLocal(etDate: dayjs.Dayjs, etHour: number) {
  const etMoment = etDate.startOf("day").hour(etHour);
  const localMoment = etMoment.tz(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const localMinutes = localMoment.hour() * 60 + localMoment.minute();
  return {
    percent: (localMinutes / (24 * 60)) * 100,
    label: localMoment.format("h:mm A"),
  };
}

export function getStatus(): StatusInfo {
  const now = dayjs();
  const nowET = now.tz(ET_ZONE);

  const promoStart = dayjs.tz(PROMO_START, ET_ZONE);
  // Docs: "through March 27, 2026 at 11:59 PM PT"
  const promoEnd = dayjs.tz(PROMO_END, PT_ZONE).hour(23).minute(59).second(59);
  const isPromoValid = now.isAfter(promoStart) && now.isBefore(promoEnd);

  const peak = isPeakTime(nowET);
  const isActive = !peak; // 2x is active when NOT in peak
  const countdownSeconds = Math.max(0, getCountdown(nowET, peak));

  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dayOfWeek = nowET.day();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Convert peak hours (ET) to user's local timezone for bar display
  const peakStart = etHourToLocal(nowET, PEAK_START_HOUR);
  const peakEnd = etHourToLocal(nowET, PEAK_END_HOUR);

  // Current position on 24h bar (in local time)
  const localMinutes = now.hour() * 60 + now.minute();
  const currentPositionPercent = (localMinutes / (24 * 60)) * 100;

  return {
    isActive,
    isPromoValid,
    countdownSeconds,
    localTime: now.format("hh:mm:ss A"),
    etTime: nowET.format("hh:mm:ss A"),
    timezone: userTz,
    nextTransitionLabel: isActive
      ? "Standard limits begin in:"
      : "2x Usage begins in:",
    dayName: dayNames[dayOfWeek],
    isWeekend,
    peakStartLocal: peakStart.label,
    peakEndLocal: peakEnd.label,
    peakStartPercent: peakStart.percent,
    peakEndPercent: peakEnd.percent,
    currentPositionPercent,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
