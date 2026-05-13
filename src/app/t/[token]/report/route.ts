import { getRequestMeta, recordTrackingEvent } from "@/lib/events";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  await recordTrackingEvent(token, "REPORTED", getRequestMeta(request));

  return new Response("신고가 기록되었습니다. 보안 신고에 참여해 주셔서 감사합니다.", {
    headers: { "content-type": "text/plain; charset=utf-8" }
  });
}
