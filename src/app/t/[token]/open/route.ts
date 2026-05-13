import { getRequestMeta, recordTrackingEvent } from "@/lib/events";

const transparentGif = Buffer.from(
  "R0lGODlhAQABAPAAAP///wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==",
  "base64"
);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  await recordTrackingEvent(token, "OPENED", getRequestMeta(request));

  return new Response(transparentGif, {
    headers: {
      "content-type": "image/gif",
      "cache-control": "no-store"
    }
  });
}
