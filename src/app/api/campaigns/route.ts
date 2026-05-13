import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const formData = await request.formData();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const templateId = String(formData.get("templateId") ?? "").trim();

  if (!name || !templateId) {
    return Response.json(
      { error: "캠페인 이름과 템플릿은 필수입니다." },
      { status: 400 }
    );
  }

  const campaign = await db.campaign.create({
    data: {
      name,
      description: description || null,
      templateId
    }
  });

  redirect(`/campaigns/${campaign.id}`);
}
