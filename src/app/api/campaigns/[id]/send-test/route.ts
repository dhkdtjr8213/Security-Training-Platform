import { db } from "@/lib/db";
import { sendTrainingEmail } from "@/lib/mailer";
import { renderEmailTemplate } from "@/lib/templates";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const to = String(formData.get("to") ?? "").trim();

  if (!to) {
    return Response.json({ error: "테스트 수신자 이메일이 필요합니다." }, { status: 400 });
  }

  const campaign = await db.campaign.findUnique({
    where: { id },
    include: { template: true }
  });

  if (!campaign) {
    return Response.json({ error: "캠페인을 찾을 수 없습니다." }, { status: 404 });
  }

  const baseUrl = process.env.APP_BASE_URL ?? "http://localhost:3000";
  const rendered = renderEmailTemplate(
    campaign.template,
    { name: "테스트 사용자", department: "보안팀" },
    {
      linkUrl: `${baseUrl}/t/test-token/link`,
      attachmentUrl: `${baseUrl}/t/test-token/attachment`,
      reportUrl: `${baseUrl}/t/test-token/report`,
      openPixelUrl: `${baseUrl}/t/test-token/open`
    }
  );

  await sendTrainingEmail({
    to,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text
  });

  return Response.json({ ok: true });
}
