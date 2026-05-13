import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewCampaignPage() {
  const templates = await db.emailTemplate.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <main className="shell">
      <p className="eyebrow">New Campaign</p>
      <h1>새 캠페인</h1>
      <form className="form" action="/api/campaigns" method="post">
        <label>
          캠페인 이름
          <input name="name" required />
        </label>
        <label>
          설명
          <textarea name="description" rows={4} />
        </label>
        <label>
          템플릿
          <select name="templateId" required>
            <option value="">선택</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">생성</button>
      </form>
    </main>
  );
}
