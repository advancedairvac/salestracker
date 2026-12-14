import { escapeHtml } from "@/lib/email/html-escape";
import { formatCurrency } from "@/lib/format/currency";
import { getCustomerDisplayName } from "@/lib/format/customer-name";
import { PACIFIC_TIME_ZONE } from "@/lib/date/pacific-time";

const DEFAULT_MESSAGES = {
  H24: "Morning, did you get those couple emails from yesterday?",
  H36: "I wanted to follow up regarding your estimate. Have you had a chance to review it?",
  W1: "I wanted to check in and see if you have any questions about the estimate.",
  W2: "Just following up to see how things are progressing and whether you need any additional information.",
  M1: "I wanted to check in one more time regarding your estimate. Please let us know if we can help.",
  MANUAL: "I wanted to follow up with you regarding this opportunity.",
};

function formatDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: PACIFIC_TIME_ZONE,
  }).format(new Date(date));
}

function formatDateTime(date) {
  if (!date) {
    return {
      date: "",
      time: "",
    };
  }

  const value = new Date(date);

  return {
    date: new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    timeZone: PACIFIC_TIME_ZONE,
    }).format(value),

    time: new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: PACIFIC_TIME_ZONE,
    }).format(value),
  };
}

function renderOptionalLine(value) {
  if (!value) return "";

  return `<div style="margin:0 0 7px;">${escapeHtml(value)}</div>`;
}

function replaceCustomerVariables(value, customerName) {
  return String(value || "")
    .replaceAll("{{customerName}}", customerName)
    .replaceAll("{{businessName}}", customerName);
}

export function getDefaultFollowUpMessage(eventType) {
  return DEFAULT_MESSAGES[eventType] || DEFAULT_MESSAGES.MANUAL;
}

export function renderFollowUpEmail({
  opportunity,
  followUp,
  customMessage,
  subject: customSubject,
}) {
  if (!opportunity || !followUp) {
    throw new Error("Opportunity and follow-up data are required.");
  }

  const customer = opportunity.customer;

  if (!customer) {
    throw new Error("Customer information is missing.");
  }

  const customerName = getCustomerDisplayName(customer, "Customer");
  const businessName = String(customer.businessName || "").trim();
  const contactName = String(customer.pocName || "").trim();
  const detailCustomerName = businessName
    ? contactName && contactName !== businessName
      ? contactName
      : ""
    : customerName;

  const jobType = opportunity.jobType || "";
  const phone = customer.phone || "";
  const email = customer.email || "";
  const value = formatCurrency(opportunity.value, {
    maximumFractionDigits: 2,
    invalidValue: "",
    emptyValue: "",
  });

  const followUpDate = formatDateTime(followUp.dueAt);
  const opportunityCreatedDate = formatDate(opportunity.createdAt);

  const message = replaceCustomerVariables(
    opportunity.noteToSelf?.trim() ||
      customMessage?.trim() ||
      getDefaultFollowUpMessage(followUp.eventType),
    customerName,
  );

  const subject = replaceCustomerVariables(
    customSubject || `Follow up with ${customerName}`,
    customerName,
  );

  const messageHtml = escapeHtml(message).replace(/\n/g, "<br />");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>${escapeHtml(subject)}</title>
</head>

<body style="
  margin:0;
  padding:0;
  background-color:#ffffff !important;
  font-family:Arial,Helvetica,sans-serif;
  color:#111111 !important;
" bgcolor="#ffffff">

  <table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    style="background-color:#ffffff !important;color:#111111 !important;"
    bgcolor="#ffffff"
  >
    <tr>
      <td align="left" style="padding:0;">

        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="
            max-width:700px;
            width:100%;
            background-color:#ffffff !important;
            margin:0;
          "
          bgcolor="#ffffff"
        >

          <tr>
            <td style="border-top:1px solid #d5d5d5;"></td>
          </tr>

          <!-- FOLLOW-UP TITLE -->

          <tr>
            <td align="left" style="
              padding:12px 15px 13px;
              font-size:23px;
              line-height:30px;
              font-weight:400;
              color:#111111 !important;
            ">
              Follow up with ${escapeHtml(customerName)}
            </td>
          </tr>

          <tr>
            <td style="border-top:1px solid #d5d5d5;"></td>
          </tr>

          <!-- OPPORTUNITY DETAILS -->

          <tr>
            <td style="
              padding:37px 29px 0;
              font-size:16px;
              line-height:21px;
              text-align:left;
              font-weight:400;
              color:#111111 !important;
            ">

              ${
                businessName
                  ? `<div style="font-weight:800;font-size:17px;margin-bottom:2px;">${escapeHtml(businessName)}</div>`
                  : ""
              }

              ${renderOptionalLine(jobType)}

              ${
                value
                  ? `<div style="margin-top:34px;margin-bottom:36px;">
                      <span style="
                        display:inline-block;
                        background-color:#000000 !important;
                        color:#ffffff !important;
                        padding:3px 5px;
                        font-size:17px;
                        font-weight:800;
                      ">${escapeHtml(value)}</span>
                    </div>`
                  : `<div style="margin-top:34px;margin-bottom:36px;"></div>`
              }

              ${
                detailCustomerName
                  ? `<div style="margin-bottom:3px;">${escapeHtml(detailCustomerName)}</div>`
                  : ""
              }

              ${renderOptionalLine(phone)}
              ${renderOptionalLine(email)}

              <!-- FOLLOW-UP DATE -->

              <div style="margin-top:28px;line-height:25px;">
                ${escapeHtml(followUpDate.date)}
              </div>

              <div style="line-height:25px;">
                ${escapeHtml(followUpDate.time)}
              </div>

              <!-- CUSTOM MESSAGE -->

              <div style="
                margin-top:25px;
                font-size:17px;
                line-height:25px;
                font-weight:400;
                color:#111111 !important;
              ">
                ${messageHtml}
              </div>

              <!-- OPPORTUNITY CREATED DATE -->

              <div style="
                margin-top:28px;
                padding-bottom:25px;
                color:#888888;
                font-size:16px;
                line-height:24px;
              ">
                <div>Date Opportunity was started :</div>
                <div>${escapeHtml(opportunityCreatedDate)}</div>
              </div>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

  const text = [
    "SALES TRACKER",
    `To: ${opportunity.assignedTo?.name || "Salesman"}`,
    "",
    subject,
    "",
    businessName,
    jobType,
    value,
    "",
    detailCustomerName,
    phone,
    email,
    "",
    followUpDate.date,
    followUpDate.time,
    "",
    message,
    "",
    "Date Opportunity was started:",
    opportunityCreatedDate,
  ]
    .filter((line) => line !== "")
    .join("\n");

  return {
    subject,
    html,
    text,
  };
}
