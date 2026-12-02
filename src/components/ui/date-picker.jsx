"use client";

import { useEffect, useRef, useState } from "react";
import Input from "@/components/ui/input";
import SvgIcon from "@/components/icons/svg-icons";

const WEEK_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function normalizeDate(value) {
  return typeof value === "string" ? value.slice(0, 10) : "";
}

function parseDate(value) {
  const normalized = normalizeDate(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return null;
  const [year, month, day] = normalized.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function displayDate(value) {
  const date = parseDate(value);
  return date
    ? date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
}

function monthLabel(date) {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function DatePicker({
  id,
  name,
  label,
  value = "",
  min,
  max,
  required = false,
  showRequiredIndicator = true,
  disabled = false,
  error,
  hint,
  onChange,
  className = "",
}) {
  const rootRef = useRef(null);
  const selectedValue = normalizeDate(value);
  const today = new Date();
  const initialDate = parseDate(selectedValue) || today;
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleOutsideClick(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setIsOpen(false);
    }

    function handleEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function openCalendar() {
    if (disabled) return;
    const anchorDate = parseDate(selectedValue) || new Date();
    setVisibleMonth(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1));
    setIsOpen((open) => !open);
  }

  function moveMonth(amount) {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function chooseDate(date) {
    const nextValue = dateKey(date);
    if ((min && nextValue < normalizeDate(min)) || (max && nextValue > normalizeDate(max))) return;
    onChange?.({ target: { name, value: nextValue } });
    setIsOpen(false);
  }

  const monthStart = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const calendarCells = [
    ...Array.from({ length: monthStart.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), index + 1)),
  ];

  return (
    <div ref={rootRef} className="relative w-full min-w-0 max-w-full">
      <div className="relative">
        <Input
          id={id || name}
          label={label}
          type="text"
          value={displayDate(selectedValue)}
          readOnly
          required={required}
          showRequiredIndicator={showRequiredIndicator}
          floatLabel
          disabled={disabled}
          error={error}
          hint={hint}
          onClick={() => {
            if (!disabled) setIsOpen(true);
          }}
          onFocus={() => {
            if (!disabled) {
              const anchorDate = parseDate(selectedValue) || new Date();
              setVisibleMonth(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1));
              setIsOpen(true);
            }
          }}
          className={`cursor-pointer pr-12 ${className}`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        />
        <input type="hidden" name={name} value={selectedValue} />
        <button
          type="button"
          onClick={openCalendar}
          disabled={disabled}
          aria-label={`Choose ${label || "date"}`}
          className="absolute right-3 top-0 flex h-[50px] w-6 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SvgIcon name="calendar" className="h-4 w-4 text-[#565656]" />
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label={`${label || "Date"} calendar`}
          className="absolute left-0 top-full z-[60] mt-1 w-[min(100%,320px)] border border-[#d5d5d5] bg-white p-3 shadow-md"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center text-xl text-[#565656] hover:bg-[#f3f3f3]"
            >
              ‹
            </button>
            <span className="text-sm font-semibold text-[#171717]">{monthLabel(visibleMonth)}</span>
            <button
              type="button"
              onClick={() => moveMonth(1)}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center text-xl text-[#565656] hover:bg-[#f3f3f3]"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7">
            {WEEK_DAYS.map((day) => (
              <span key={day} className="py-2 text-center text-[10px] font-medium text-[#777]">{day}</span>
            ))}
            {calendarCells.map((date, index) => {
              if (!date) return <span key={`empty-${index}`} className="h-9" />;
              const key = dateKey(date);
              const isDisabled = (min && key < normalizeDate(min)) || (max && key > normalizeDate(max));
              const isSelected = key === selectedValue;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={Boolean(isDisabled)}
                  onClick={() => chooseDate(date)}
                  aria-pressed={isSelected}
                  className={`mx-auto flex h-8 w-8 items-center justify-center text-xs transition-colors ${
                    isSelected
                      ? "bg-black text-white"
                      : isDisabled
                        ? "cursor-not-allowed text-[#c8c8c8]"
                        : "text-[#222] hover:bg-[#eeeeee]"
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
