import type { Role } from "./auth";

export type ReportEventType =
  | "OPENED"
  | "LINK_CLICKED"
  | "ATTACHMENT_LINK_CLICKED"
  | "FORM_VIEWED"
  | "FORM_SUBMITTED"
  | "REPORTED";

type ReportRecipient = {
  campaignRecipientId: string;
  department: string;
};

type ReportEvent = {
  campaignRecipientId: string;
  type: ReportEventType;
};

type AggregateInput = {
  recipients: ReportRecipient[];
  events: ReportEvent[];
};

export function buildAggregateReport(input: AggregateInput) {
  const departments = new Map<
    string,
    {
      department: string;
      recipients: number;
      linkClicks: number;
      attachmentClicks: number;
      reports: number;
      clickRate: number;
      reportRate: number;
    }
  >();

  for (const recipient of input.recipients) {
    const current =
      departments.get(recipient.department) ??
      {
        department: recipient.department,
        recipients: 0,
        linkClicks: 0,
        attachmentClicks: 0,
        reports: 0,
        clickRate: 0,
        reportRate: 0
      };

    current.recipients += 1;
    departments.set(recipient.department, current);
  }

  const uniqueEvents = new Set(
    input.events.map((event) => `${event.campaignRecipientId}:${event.type}`)
  );
  const recipientDepartment = new Map(
    input.recipients.map((recipient) => [
      recipient.campaignRecipientId,
      recipient.department
    ])
  );

  for (const uniqueEvent of uniqueEvents) {
    const [campaignRecipientId, type] = uniqueEvent.split(":") as [
      string,
      ReportEventType
    ];
    const department = recipientDepartment.get(campaignRecipientId);
    if (!department) continue;

    const current = departments.get(department);
    if (!current) continue;

    if (type === "LINK_CLICKED") current.linkClicks += 1;
    if (type === "ATTACHMENT_LINK_CLICKED") current.attachmentClicks += 1;
    if (type === "REPORTED") current.reports += 1;
  }

  const result = Array.from(departments.values()).map((department) => {
    const riskyClicks = department.linkClicks + department.attachmentClicks;

    return {
      ...department,
      clickRate: department.recipients === 0 ? 0 : riskyClicks / department.recipients,
      reportRate: department.recipients === 0 ? 0 : department.reports / department.recipients
    };
  });

  return {
    departments: result.sort((a, b) => a.department.localeCompare(b.department))
  };
}

export function getPersonalReportAccess(role: Role) {
  if (role === "SECURITY_MANAGER") {
    return { allowed: true } as const;
  }

  return {
    allowed: false,
    reason: "개인별 상세 리포트는 보안 관리자만 볼 수 있습니다."
  } as const;
}
