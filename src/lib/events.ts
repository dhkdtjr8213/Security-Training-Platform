import type { TrackingEventType } from "@prisma/client";
import { db } from "./db";

type RequestMeta = {
  userAgent?: string | null;
  ipAddress?: string | null;
};

export async function recordTrackingEvent(
  token: string,
  type: TrackingEventType,
  meta: RequestMeta = {}
) {
  const campaignRecipient = await db.campaignRecipient.findUnique({
    where: { token },
    select: {
      id: true,
      campaignId: true
    }
  });

  if (!campaignRecipient) {
    return { ok: false, reason: "unknown-token" } as const;
  }

  await db.trackingEvent.create({
    data: {
      campaignId: campaignRecipient.campaignId,
      campaignRecipientId: campaignRecipient.id,
      type,
      userAgent: meta.userAgent ?? undefined,
      ipAddress: meta.ipAddress ?? undefined
    }
  });

  return { ok: true } as const;
}

export function getRequestMeta(request: Request): RequestMeta {
  return {
    userAgent: request.headers.get("user-agent"),
    ipAddress:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip")
  };
}
