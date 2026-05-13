import { randomBytes } from "node:crypto";

export function createTrackingToken() {
  return randomBytes(32).toString("base64url");
}
