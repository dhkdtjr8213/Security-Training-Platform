import { notFound } from "next/navigation";
import { buildAggregateReport } from "@/lib/reports";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type CampaignRecipientForReport = {
  id: string;
  recipient: {
    department: string;
  };
};

type TrackingEventForReport = {
  campaignRecipientId: string;
  type: ReportableEventType;
};

type ReportableEventType =
  | "OPENED"
  | "LINK_CLICKED"
  | "ATTACHMENT_LINK_CLICKED"
  | "FORM_VIEWED"
  | "FORM_SUBMITTED"
  | "REPORTED";

const reportableEventTypes: readonly string[] = [
  "OPENED",
  "LINK_CLICKED",
  "ATTACHMENT_LINK_CLICKED",
  "FORM_VIEWED",
  "FORM_SUBMITTED",
  "REPORTED"
];

function isReportableEvent(
  event: { campaignRecipientId: string; type: string }
): event is TrackingEventForReport {
  return reportableEventTypes.includes(event.type);
}

export default async function CampaignDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await db.campaign.findUnique({
    where: { id },
    include: {
      recipients: {
        include: { recipient: true }
      },
      events: true
    }
  });

  if (!campaign) notFound();

  const report = buildAggregateReport({
    recipients: campaign.recipients.map((item: CampaignRecipientForReport) => ({
      campaignRecipientId: item.id,
      department: item.recipient.department
    })),
    events: campaign.events.filter(isReportableEvent).map((event) => ({
      campaignRecipientId: event.campaignRecipientId,
      type: event.type as ReportableEventType
    }))
  });

  return (
    <main className="shell">
      <p className="eyebrow">Campaign Detail</p>
      <h1>{campaign.name}</h1>
      <p>{campaign.description}</p>
      <section>
        <h2>대상자 업로드</h2>
        <form
          className="form"
          action={`/api/campaigns/${campaign.id}/recipients`}
          method="post"
          encType="multipart/form-data"
        >
          <label>
            CSV 파일
            <input name="file" type="file" accept=".csv,text/csv" required />
          </label>
          <button type="submit">업로드</button>
        </form>
      </section>
      <section>
        <h2>발송</h2>
        <form action={`/api/campaigns/${campaign.id}/launch`} method="post">
          <button type="submit">캠페인 발송</button>
        </form>
      </section>
      <section>
        <h2>부서별 결과</h2>
        <div className="table">
          <div className="row header">
            <span>부서</span>
            <span>대상자</span>
            <span>클릭</span>
            <span>첨부형 클릭</span>
            <span>신고</span>
          </div>
          {report.departments.map((department) => (
            <div className="row" key={department.department}>
              <span>{department.department}</span>
              <span>{department.recipients}</span>
              <span>{department.linkClicks}</span>
              <span>{department.attachmentClicks}</span>
              <span>{department.reports}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
