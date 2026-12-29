import { getZonedDateTimeUtc, PACIFIC_TIME_ZONE } from "./pacific-time.js";
export const DEFAULT_FOLLOW_UP_TIME = "07:30";
export function isValidFollowUpTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
export function getFollowUpDateTime(date, time = DEFAULT_FOLLOW_UP_TIME) {
  if (!isValidFollowUpTime(time)) return null;
  const [hour, minute] = time.split(":").map(Number);
  const result = getZonedDateTimeUtc(date, hour, minute);
  if (!result) return null;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: PACIFIC_TIME_ZONE, year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(result).filter(p => p.type !== "literal").map(p => [p.type, p.value]));
  if ([parts.year, parts.month, parts.day].join("-") !== date ||
      [parts.hour, parts.minute].join(":") !== time) return null;
  return result;
}
export function getFollowUpTimeFromDate(date) {
  if (!date) return DEFAULT_FOLLOW_UP_TIME;
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return DEFAULT_FOLLOW_UP_TIME;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: PACIFIC_TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(value);
}
