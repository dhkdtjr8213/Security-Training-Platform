import { redirect } from "next/navigation";
import { getRequestMeta, recordTrackingEvent } from "@/lib/events";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  await request.formData();
  await recordTrackingEvent(token, "FORM_SUBMITTED", getRequestMeta(request));
  redirect(`/t/${token}/debrief`);
}
