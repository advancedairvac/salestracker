export const PACIFIC_TIME_ZONE = "America/Los_Angeles";

function getParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );
}

export function getDateValueInTimeZone(date, timeZone = PACIFIC_TIME_ZONE) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";

  const { year, month, day } = getParts(date, timeZone);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getZonedDateTimeUtc(
  dateValue,
  hour,
  minute = 0,
  timeZone = PACIFIC_TIME_ZONE,
) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateValue || ""));
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const dateCheck = new Date(Date.UTC(year, month - 1, day));

  if (
    dateCheck.getUTCFullYear() !== year ||
    dateCheck.getUTCMonth() !== month - 1 ||
    dateCheck.getUTCDate() !== day ||
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23 ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  const targetWallTime = Date.UTC(year, month - 1, day, hour, minute);
  let utcTime = targetWallTime;

  // Re-evaluate the zone offset after each adjustment so DST is handled for
  // the selected date rather than using today's Pacific offset.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const actualParts = getParts(new Date(utcTime), timeZone);
    const actualWallTime = Date.UTC(
      actualParts.year,
      actualParts.month - 1,
      actualParts.day,
      actualParts.hour,
      actualParts.minute,
      actualParts.second,
    );
    const adjustment = targetWallTime - actualWallTime;

    if (adjustment === 0) break;
    utcTime += adjustment;
  }

  return new Date(utcTime);
}
