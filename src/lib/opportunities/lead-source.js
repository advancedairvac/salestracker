export const LEAD_SOURCE_OPTIONS = [
  { value: "SELF_GENERATED", label: "Self Generated" },
  { value: "COMPANY", label: "Company Generated" },
];

export function isLeadSource(value) {
  return LEAD_SOURCE_OPTIONS.some((option) => option.value === value);
}
