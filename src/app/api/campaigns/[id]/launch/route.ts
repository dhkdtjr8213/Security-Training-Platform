import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { recordTrackingEvent } from "@/lib/events";
import { sendTrainingEmail } from "@/lib/mailer";
import { renderEmailTemplate } from "@/lib/templates";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const campaign = await db.campaign.findUnique({
    where: { id },
    include: {
      template: true,
      recipients: {
        include: {
          recipient: true
        }
      }
    }
  });

  if (!campaign) {
    return Response.json({ error: "캠페인을 찾을 수 없습니다." }, { status: 404 });
  }

  await db.campaign.update({
    where: { id },
    data: { status: "SENDING", launchedAt: new Date() }
  });

  for (const campaignRecipient of campaign.recipients) {
    const baseUrl = process.env.APP_BASE_URL ?? "http://localhost:3000";
    const token = campaignRecipient.token;
    const rendered = renderEmailTemplate(
      campaign.template,
      {
        name: campaignRecipient.recipient.name,
        department: campaignRecipient.recipient.department
      },
      {
        linkUrl: `${baseUrl}/t/${token}/link`,
        attachmentUrl: `${baseUrl}/t/${token}/attachment`,
        reportUrl: `${baseUrl}/t/${token}/report`,
        openPixelUrl: `${baseUrl}/t/${token}/open`
      }
    );

    try {
      await sendTrainingEmail({
        to: campaignRecipient.recipient.email,
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text
      });
      await db.campaignRecipient.update({
        where: { id: campaignRecipient.id },
        data: { sendStatus: "SENT", sentAt: new Date(), error: null }
      });
      await recordTrackingEvent(token, "SENT");
    } catch (error) {
      await db.campaignRecipient.update({
        where: { id: campaignRecipient.id },
        data: {
          sendStatus: "FAILED",
          error: error instanceof Error ? error.message : "알 수 없는 발송 오류"
        }
      });
      await recordTrackingEvent(token, "DELIVERY_FAILED");
    }
  }

  await db.campaign.update({
    where: { id },
    data: { status: "SENT" }
  });

  redirect(`/campaigns/${id}`);
}
