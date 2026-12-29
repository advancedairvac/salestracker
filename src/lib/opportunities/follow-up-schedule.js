import { getFollowUpDateTime, DEFAULT_FOLLOW_UP_TIME } from "../date/follow-up-time.js";
import {
  addHours,
} from "./date-helpers.js";

function addOneMonthUtc(date) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + 1);
  const last = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, last));
  return result;
}

export const STANDARD_FOLLOW_UP_CONFIG = [
  {
    sequence: 1,
    eventType: "H24",
    type: "EMAIL",
    getDueAt: (date) => addHours(date, 24),
  },
  {
    sequence: 2,
    eventType: "H36",
    type: "TEXT",
    getDueAt: (date) => addHours(date, 36),
  },
  {
    sequence: 3,
    eventType: "W1",
    type: "EMAIL",
    getDueAt: (date) => addHours(date, 7 * 24),
  },
  {
    sequence: 4,
    eventType: "W2",
    type: "CALL",
    getDueAt: (date) => addHours(date, 14 * 24),
  },
  {
    sequence: 5,
    eventType: "M1",
    type: "CALL",
    getDueAt: (date) => addOneMonthUtc(date),
  },
];

export const MANUAL_FOLLOW_UP_CONFIG = {
  sequence: 6,
  eventType: "MANUAL",
  type: "CALL",
};

export function getStandardFollowUps(opportunityDate, time = DEFAULT_FOLLOW_UP_TIME) {
  const date = new Date(opportunityDate);
  if (!Number.isNaN(date.getTime())) date.setUTCHours(0, 0, 0, 0);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid opportunity date.");
  }

  return STANDARD_FOLLOW_UP_CONFIG.map((item) => ({
    sequence: item.sequence,
    eventType: item.eventType,
    type: item.type,
    dueAt: getFollowUpDateTime(item.getDueAt(date).toISOString().slice(0, 10), time) || (() => { throw new Error('INVALID_FOLLOW_UP_TIME'); })(),
  }));
}

export function getManualFollowUp(dueAt = null) {
  return {
    ...MANUAL_FOLLOW_UP_CONFIG,
    dueAt,
  };
}
