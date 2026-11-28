export function getCustomerDisplayName(customer, fallback = "—") {
  if (!customer) return fallback;

  const businessName = String(customer.businessName || "").trim();
  const contactName = String(customer.pocName || "").trim();
  const serviceTitanName = String(customer.name || "").trim();
  const fullName = [customer.firstName, customer.lastName]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(" ");

  return businessName || contactName || serviceTitanName || fullName || fallback;
}
