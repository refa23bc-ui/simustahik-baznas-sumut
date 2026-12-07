import "server-only";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return hdrs.get("x-real-ip") ?? "unknown";
}

export async function enforceRateLimit(
  scope: "submit" | "track",
  maxRequests: number,
  windowSeconds: number
): Promise<boolean> {
  const ip = await getClientIp();
  const key = `${scope}:${ip}`;
  const admin = createAdminClient();

  const { data, error } = await admin.rpc("check_rate_limit", {
    p_key: key,
    p_max_requests: maxRequests,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("Rate limit RPC error:", error.message);
    return true; // Fail open only on transient DB error; log for monitoring
  }

  return Boolean(data);
}
