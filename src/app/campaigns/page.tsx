import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const campaigns = await db.campaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      recipients: true,
      events: true
    }
  });

  return (
    <main className="shell">
      <div className="toolbar">
        <div>
          <p className="eyebrow">Campaigns</p>
          <h1>캠페인</h1>
        </div>
        <Link href="/campaigns/new">새 캠페인</Link>
      </div>
      <div className="table">
        <div className="row header">
          <span>이름</span>
          <span>상태</span>
          <span>대상자</span>
          <span>이벤트</span>
        </div>
        {campaigns.map((campaign) => (
          <Link className="row" href={`/campaigns/${campaign.id}`} key={campaign.id}>
            <span>{campaign.name}</span>
            <span>{campaign.status}</span>
            <span>{campaign.recipients.length}</span>
            <span>{campaign.events.length}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
