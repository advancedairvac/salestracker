"use client";

import { useEffect, useRef, useState } from "react";
import Input from "@/components/ui/input";

const pad = (value) => String(value).padStart(2, "0");
const hourLabel = (hour) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || "");

function parseTime(text) {
  const match = /^\s*(\d{1,2})(?::(\d{2}))?\s*([ap](?:\.?m\.?)?)?\s*$/i.exec(text || "");
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  const period = match[3]?.[0].toLowerCase();
  if (minute > 59 || (period ? hour < 1 || hour > 12 : hour > 23)) return null;
  if (period) hour = hour % 12 + (period === "p" ? 12 : 0);
  return `${pad(hour)}:${pad(minute)}`;
}

export default function TimePicker({
  id, name, label = "Time", value = "", onChange, disabled = false, required = false,
}) {
  const root = useRef(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("hour");
  const [hour, setHour] = useState(7);
  const [minute, setMinute] = useState("30");
  const [draft, setDraft] = useState(null);
  const cancelEdit = useRef(false);
  const valid = isTime(value);
  const [currentHour, currentMinute] = valid ? value.split(":") : ["", ""];
  const display = valid
    ? `${Number(currentHour) % 12 || 12}:${currentMinute} ${Number(currentHour) < 12 ? "AM" : "PM"}`
    : "";

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function show() {
    if (disabled || open) return;
    const selected = parseTime(draft) || (valid ? value : "07:30");
    const [selectedHour, selectedMinute] = selected.split(":");
    setHour(Number(selectedHour));
    setMinute(selectedMinute);
    setStep("hour");
    setOpen(true);
  }

  function save(nextMinute = minute) {
    const next = `${pad(hour)}:${pad(nextMinute)}`;
    if (!isTime(next)) return;
    onChange?.({ target: { name, value: next } });
    setDraft(null);
    setOpen(false);
  }

  function finishEditing() {
    if (cancelEdit.current) cancelEdit.current = false;
    else if (draft !== null) {
      const parsed = parseTime(draft);
      if (parsed && parsed !== value) onChange?.({ target: { name, value: parsed } });
    }
    setDraft(null);
  }

  return (
    <div ref={root} className="relative w-full min-w-0">
      <Input
        id={id || name} label={label} value={draft ?? display} floatLabel
        disabled={disabled} required={required} showRequiredIndicator={false}
        onFocus={() => { setDraft(display); setOpen(false); }}
        onChange={event => setDraft(event.target.value)}
        onBlur={finishEditing}
        onClick={event => {
          if (event.clientX - event.currentTarget.getBoundingClientRect().left > 120) show();
        }}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            if (event.key === "Escape") cancelEdit.current = true;
            event.currentTarget.blur();
            setOpen(false);
          }
          if (event.key === "ArrowDown") { event.preventDefault(); show(); }
        }}
        className="pr-12" aria-haspopup="dialog" aria-expanded={open}
      />
      <input type="hidden" name={name} value={value} />
      <button
        type="button" disabled={disabled} onClick={open ? () => setOpen(false) : show}
        aria-label={`Choose ${label}`} aria-expanded={open}
        className="absolute right-3 top-0 flex h-[50px] w-6 items-center justify-center text-[#565656] disabled:opacity-50"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" />
        </svg>
      </button>
      {open && (
        <div role="dialog" aria-label={label} className="absolute left-0 top-full z-[60] mt-1 w-[min(100%,320px)] border border-[#d5d5d5] bg-white p-3 shadow-md">
          <div className="mb-2 flex items-center justify-between">
            {step === "minute" && <button type="button" onClick={() => setStep("hour")} aria-label="Back to hours" className="px-2 text-lg text-[#565656]">‹</button>}
            <span className="text-sm font-semibold text-[#171717]">{step === "hour" ? "Select hour" : `${hourLabel(hour)} · Select minute`}</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: step === "hour" ? 24 : 12 }, (_, index) => {
              const selected = step === "hour" ? hour === index : Number(minute) === index * 5;
              return (
                <button key={index} type="button" aria-pressed={selected}
                  onClick={() => {
                    if (step === "hour") { setHour(index); setStep("minute"); }
                    else save(pad(index * 5));
                  }}
                  className={`flex h-8 items-center justify-center text-xs ${selected ? "bg-black text-white" : "text-[#222] hover:bg-[#eee]"}`}
                >{step === "hour" ? hourLabel(index) : pad(index * 5)}</button>
              );
            })}
          </div>
          {step === "minute" && (
            <div className="mt-3 flex items-center gap-2 border-t border-[#ddd] pt-2">
              <label className="text-xs text-[#565656]">Minute
                <input type="number" min="0" max="59" value={minute} onChange={e => setMinute(e.target.value)}
                  className="ml-2 w-14 border border-[#d5d5d5] px-1 py-1 text-sm" />
              </label>
              <button type="button" disabled={minute === "" || !/^\d{1,2}$/.test(minute) || Number(minute) > 59}
                onClick={() => save(Number(minute))} className="ml-auto bg-black px-3 py-1 text-xs text-white disabled:opacity-50">Done</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
