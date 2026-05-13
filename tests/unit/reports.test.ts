import { describe, expect, it } from "vitest";
import {
  buildAggregateReport,
  getPersonalReportAccess
} from "@/lib/reports";

describe("reports", () => {
  it("aggregates unique events by department", () => {
    const report = buildAggregateReport({
      recipients: [
        { campaignRecipientId: "cr1", department: "Finance" },
        { campaignRecipientId: "cr2", department: "Finance" },
        { campaignRecipientId: "cr3", department: "IT" }
      ],
      events: [
        { campaignRecipientId: "cr1", type: "LINK_CLICKED" },
        { campaignRecipientId: "cr1", type: "LINK_CLICKED" },
        { campaignRecipientId: "cr2", type: "REPORTED" },
        { campaignRecipientId: "cr3", type: "ATTACHMENT_LINK_CLICKED" }
      ]
    });

    expect(report.departments).toEqual([
      {
        department: "Finance",
        recipients: 2,
        linkClicks: 1,
        attachmentClicks: 0,
        reports: 1,
        clickRate: 0.5,
        reportRate: 0.5
      },
      {
        department: "IT",
        recipients: 1,
        linkClicks: 0,
        attachmentClicks: 1,
        reports: 0,
        clickRate: 1,
        reportRate: 0
      }
    ]);
  });

  it("allows only security managers to access personal reports", () => {
    expect(getPersonalReportAccess("SECURITY_MANAGER")).toEqual({ allowed: true });
    expect(getPersonalReportAccess("ADMIN")).toEqual({
      allowed: false,
      reason: "개인별 상세 리포트는 보안 관리자만 볼 수 있습니다."
    });
  });
});
