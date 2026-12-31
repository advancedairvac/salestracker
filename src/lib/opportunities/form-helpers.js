
export function getFormValue(formData, key) {
  return formData.get(key)?.toString().trim() || "";
}

export function getFormValues(formData) {
  return {
    customerId: getFormValue(formData, "customerId"),
    stCustomerId: getFormValue(formData, "stCustomerId"),
    titanCustomerCacheVerified: getFormValue(
      formData,
      "titanCustomerCacheVerified",
    ),
    opportunityDate: getFormValue(formData, "opportunityDate"),
    pocName: getFormValue(formData, "pocName"),
    businessName: getFormValue(formData, "businessName"),
    jobType: getFormValue(formData, "jobType"),
    customJobType: getFormValue(formData, "customJobType"),
    email: getFormValue(formData, "email"),
    textMessage: getFormValue(formData, "textMessage"),
    note: getFormValue(formData, "note"),
    noteToSelf: getFormValue(formData, "noteToSelf"),
    phone: getFormValue(formData, "phone"),
    location: getFormValue(formData, "location"),
    value: getFormValue(formData, "value"),
    assignedToId: getFormValue(formData, "assignedToId"),
    source: getFormValue(formData, "source"),
    followUpMode: getFormValue(formData, "followUpMode") || "STANDARD",
    followUpDate: getFormValue(formData, "followUpDate"),
    followUpTime: getFormValue(formData, "followUpTime"),
  };
}

export function getErrorState(error, values) {
  return { error, values };
}
