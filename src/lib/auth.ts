export type Role = "ADMIN" | "SECURITY_MANAGER" | "VIEWER";

export function canCreateCampaign(role: Role) {
  return role === "ADMIN" || role === "SECURITY_MANAGER";
}

export function canViewPersonalReport(role: Role) {
  return role === "SECURITY_MANAGER";
}

export function canViewAggregateReport(role: Role) {
  return role === "ADMIN" || role === "SECURITY_MANAGER" || role === "VIEWER";
}
