"use client";

export default function Toggle({
  checked,
  onChange,
  disabled = false,
  label = "Toggle setting",
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
        checked ? "bg-[#8dc63f]" : "bg-[#d4d4d4]"
      } disabled:cursor-not-allowed disabled:opacity-60`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-all duration-200 ${
          checked ? "left-[24px]" : "left-[3px]"
        }`}
      />
    </button>
  );
}
