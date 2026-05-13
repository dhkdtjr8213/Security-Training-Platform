import { redirect } from "next/navigation";
import { getRequestMeta, recordTrackingEvent } from "@/lib/events";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  await recordTrackingEvent(token, "LINK_CLICKED", getRequestMeta(request));
  redirect(`/t/${token}/debrief`);
}
