
"use client";

import { useEffect, useState } from "react";

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(dateString) {
  if (!dateString) return null;

  const [year, month, day] = dateString.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function parseManualDate(value) {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return "";

  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) {
    return "";
  }

  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "";
  }

  return toDateKey(date);
}

function formatManualDate(dateKey) {
  const date = parseDate(dateKey);
  if (!date) return "";

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}/${date.getFullYear()}`;
}

function getMonthName(date) {
  return date.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function getMonthDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return [
    ...Array.from({ length: startDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      return new Date(year, month, index + 1);
    }),
  ];
}

export default function CustomDateCalendar({
  startDate = "",
  endDate = "",
  onDateSelect,
  onApply,
  onCancel,
}) {
  // TODAY
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayKey = toDateKey(today);

  // INITIAL MONTH
  const initialMonth = parseDate(endDate) || parseDate(startDate) || today;

  const [currentMonth, setCurrentMonth] = useState(
    new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1),
  );
  const [editingDateField, setEditingDateField] = useState(null);
  const isDateEntryVisible = editingDateField !== null;
  const [startDateInput, setStartDateInput] = useState(() => formatManualDate(startDate));
  const [endDateInput, setEndDateInput] = useState(() => formatManualDate(endDate));

  useEffect(() => {
    setStartDateInput(formatManualDate(startDate));
    setEndDateInput(formatManualDate(endDate));
  }, [startDate, endDate]);

  // CURRENT MONTH LIMIT
  const maxMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // LEFT MONTH
  const previousMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() - 1,
    1,
  );

  // RIGHT MONTH
  const months = [previousMonth, currentMonth];

  // MONTH NAVIGATION
  function changeMonth(direction) {
    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + direction,
      1,
    );

    // Prevent navigating into future months
    if (nextMonth > maxMonth) return;

    setCurrentMonth(nextMonth);
  }

  function handleManualDateChange(field, value) {
    if (field === "startDate") setStartDateInput(value);
    else setEndDateInput(value);

    if (!value.trim()) {
      onDateSelect?.({
        startDate: field === "startDate" ? "" : startDate,
        endDate: field === "endDate" ? "" : endDate,
      });
      return;
    }

    const dateKey = parseManualDate(value);
    if (!dateKey || dateKey > todayKey) return;

    onDateSelect?.({
      startDate: field === "startDate" ? dateKey : startDate,
      endDate: field === "endDate" ? dateKey : endDate,
    });

    const date = parseDate(dateKey);
    setCurrentMonth(
      new Date(
        date.getFullYear(),
        date.getMonth() + (field === "startDate" ? 1 : 0),
        1,
      ),
    );
  }

  // DATE SELECTION
  function handleDateClick(date) {
    if (!date) return;

    const dateKey = toDateKey(date);

    // Prevent future date selection
    if (dateKey > todayKey) return;

    if (
      !startDate ||
      (startDate && endDate) ||
      dateKey < startDate
    ) {
      onDateSelect?.({
        startDate: dateKey,
        endDate: "",
      });
      setEditingDateField(null);

      return;
    }

    onDateSelect?.({
      startDate,
      endDate: dateKey,
    });
    setEditingDateField(null);
  }

  // RENDER MONTH
  function renderMonth(monthDate, monthIndex) {
    const days = getMonthDays(monthDate);

    return (
      <div
        key={`${monthDate.getFullYear()}-${monthDate.getMonth()}`}
        className={[
          "min-w-0 flex-1",
          monthIndex === 1
            ? "border-l border-[#e5e5e5] pl-4 sm:pl-6"
            : "pr-4 sm:pr-6",
        ].join(" ")}
      >
        {/* WEEK DAYS */}
        <div className="mb-2 grid grid-cols-7">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[10px] text-[#777] sm:text-xs"
            >
              {day}
            </div>
          ))}
        </div>

        {/* MONTH DATES */}
        <div className="grid grid-cols-7">
          {days.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${monthIndex}-${index}`}
                  className="h-9"
                />
              );
            }

            const dateKey = toDateKey(date);
            const isFuture = dateKey > todayKey;

            const isStart = dateKey === startDate;
            const isEnd = dateKey === endDate;

            const isInRange =
              startDate &&
              endDate &&
              dateKey > startDate &&
              dateKey < endDate;

            const isSelected = isStart || isEnd;

            return (
              <div
                key={dateKey}
                className={[
                  "relative flex h-9 items-center justify-center",
                  isInRange ? "bg-[#eeeeee]" : "",
                ].join(" ")}
              >
                <button
                  type="button"
                  disabled={isFuture}
                  onClick={() => handleDateClick(date)}
                  aria-label={date.toDateString()}
                  className={[
                    "flex h-8 w-8 items-center justify-center",
                    "text-xs transition-colors",
                    isSelected
                      ? "bg-[#222] text-white"
                      : isFuture
                        ? "text-[#d4d4d4]"
                        : "text-[#222] hover:bg-[#eeeeee]",
                    isFuture
                      ? "cursor-not-allowed"
                      : "cursor-pointer",
                  ].join(" ")}
                >
                  {date.getDate()}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // RENDER
  const manualStartKey = parseManualDate(startDateInput);
  const manualEndKey = parseManualDate(endDateInput);
  const manualRangeIsValid =
    Boolean(manualStartKey && manualEndKey) &&
    manualStartKey <= manualEndKey &&
    manualEndKey <= todayKey;

  return (
    <div className="w-full bg-white pt-3">
      {/* MONTH HEADER + NAVIGATION */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center bg-black pb-[4px] text-white transition hover:bg-[#333]"
        >
          <span className="text-xl leading-none">‹</span>
        </button>

        <div className="grid flex-1 grid-cols-2">
          {months.map((month, index) => {
            const dateField = index === 0 ? "startDate" : "endDate";
            const dateValue = index === 0 ? startDateInput : endDateInput;

            return (
              <div
                key={`${month.getFullYear()}-${month.getMonth()}`}
                className={[
                  "min-w-0 text-center text-sm font-semibold text-black",
                  index === 1 ? "border-l border-[#e5e5e5]" : "",
                ].join(" ")}
              >
                {isDateEntryVisible ? (
                  <div className="px-1">
                    <input
                      autoFocus={dateField === editingDateField}
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="MM/DD/YYYY"
                      aria-label={`${index === 0 ? "Start" : "End"} date in MM/DD/YYYY format`}
                      value={dateValue}
                      onChange={(event) =>
                        handleManualDateChange(dateField, event.target.value)
                      }
                      className="mt-1 w-full border border-[#d5d5d5] px-1 py-1.5 text-[10px] font-normal text-[#222] outline-none placeholder:text-[#999] focus:border-black sm:px-2 sm:text-xs"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingDateField(dateField)}
                    aria-label={`Edit date range; calendar month is ${getMonthName(month)}`}
                    className="px-1 py-1 hover:underline"
                  >
                    {getMonthName(month)}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          disabled={currentMonth >= maxMonth}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center bg-black pb-[4px] text-white transition hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="text-xl leading-none">›</span>
        </button>
      </div>

      {/* TWO MONTH CALENDAR */}
      <div className="grid grid-cols-2">
        {months.map((month, index) => renderMonth(month, index))}
      </div>

      {/* ACTIONS */}
      <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#e5e5e5] pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bg-[#eeeeee] px-5 py-2 text-xs font-medium text-[#222] transition hover:bg-[#e5e5e5"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={
            !startDate ||
            !endDate ||
            startDate > endDate ||
            endDate > todayKey ||
            !manualRangeIsValid
          }
          onClick={onApply}
          className="bg-[#222] px-5 py-2 text-xs font-medium text-white transition hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
