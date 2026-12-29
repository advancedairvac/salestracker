export { addDays } from "../date/date-utils.js";
import { getFollowUpDateTime, DEFAULT_FOLLOW_UP_TIME } from "../date/follow-up-time.js";

export function parseDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function parseManualFollowUpDate(value, time = DEFAULT_FOLLOW_UP_TIME) {
  const date = parseDate(value);

  if (!date) {
    // Accept an absolute timestamp from clients running an older bundle.
    if (typeof value !== "string" || !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
      return null;
    }

    const absoluteDate = new Date(value);
    return Number.isNaN(absoluteDate.getTime()) ? null : absoluteDate;
  }

  return getFollowUpDateTime(value, time);
}

export function addHours(date, hours) {
  const result = new Date(date);

  if (Number.isNaN(result.getTime()) || !Number.isFinite(hours)) {
    throw new Error("Invalid date or hour value.");
  }

  return new Date(result.getTime() + hours * 60 * 60 * 1000);
}

export function addOneMonth(date) {
  const result = new Date(date);

  if (Number.isNaN(result.getTime())) {
    throw new Error("Invalid date.");
  }

  const originalDay = result.getDate();

  result.setDate(1);
  result.setMonth(result.getMonth() + 1);

  const lastDayOfMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate();

  result.setDate(Math.min(originalDay, lastDayOfMonth));

  return result;
}
