import { describe, expect, it } from "vitest";
import {
  canCreateCampaign,
  canViewAggregateReport,
  canViewPersonalReport
} from "@/lib/auth";

describe("role permissions", () => {
  it("allows admins and security managers to create campaigns", () => {
    expect(canCreateCampaign("ADMIN")).toBe(true);
    expect(canCreateCampaign("SECURITY_MANAGER")).toBe(true);
    expect(canCreateCampaign("VIEWER")).toBe(false);
  });

  it("allows only security managers to view personal reports", () => {
    expect(canViewPersonalReport("SECURITY_MANAGER")).toBe(true);
    expect(canViewPersonalReport("ADMIN")).toBe(false);
    expect(canViewPersonalReport("VIEWER")).toBe(false);
  });

  it("allows every admin role to view aggregate reports", () => {
    expect(canViewAggregateReport("ADMIN")).toBe(true);
    expect(canViewAggregateReport("SECURITY_MANAGER")).toBe(true);
    expect(canViewAggregateReport("VIEWER")).toBe(true);
  });
});
