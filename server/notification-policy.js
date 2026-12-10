export function canReceiveNotification({ accountStatus, accountRole, adminId, type, actorAdminId }) {
  if (accountStatus !== "ACTIVE" || !adminId || adminId === actorAdminId) return false;
  return type !== "ADMIN_ACTIVITY" || accountRole === "MAIN_ADMIN";
}

export function publicRequestNotificationType(requestType) {
  return ({ BOOK_DEMO: "DEMO_REQUEST", GET_STARTED: "GET_STARTED", CONTACT: "WEBSITE_ENQUIRY" })[requestType] || null;
}
