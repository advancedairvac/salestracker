export function getOpportunityCustomer(opportunity) {
  const customer = opportunity?.customer;
  const snapshot = opportunity?.customerSnapshot;

  if (!customer) return snapshot || null;
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return customer;
  }

  const merged = { ...snapshot, ...customer };

  for (const field of [
    "stCustomerId",
    "businessName",
    "pocName",
    "phone",
    "email",
    "location",
  ]) {
    const linkedValue = String(customer[field] || "").trim();
    const snapshotValue = String(snapshot[field] || "").trim();
    merged[field] = linkedValue || snapshotValue || null;
  }

  return merged;
}
