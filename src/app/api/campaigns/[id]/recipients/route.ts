import { redirect } from "next/navigation";
import { parseRecipientsCsv } from "@/lib/csv";
import { db } from "@/lib/db";
import { createTrackingToken } from "@/lib/tokens";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "CSV 파일이 필요합니다." }, { status: 400 });
  }

  const parsed = parseRecipientsCsv(await file.text());
  if (!parsed.ok) {
    return Response.json({ errors: parsed.errors }, { status: 400 });
  }

  for (const item of parsed.recipients) {
    const recipient = await db.recipient.upsert({
      where: { email: item.email },
      update: {
        name: item.name,
        department: item.department,
        employeeId: item.employeeId,
        title: item.title,
        location: item.location,
        managerEmail: item.managerEmail
      },
      create: {
        email: item.email,
        name: item.name,
        department: item.department,
        employeeId: item.employeeId,
        title: item.title,
        location: item.location,
        managerEmail: item.managerEmail
      }
    });

    await db.campaignRecipient.upsert({
      where: {
        campaignId_recipientId: {
          campaignId: id,
          recipientId: recipient.id
        }
      },
      update: {},
      create: {
        campaignId: id,
        recipientId: recipient.id,
        token: createTrackingToken()
      }
    });
  }

  redirect(`/campaigns/${id}`);
}
