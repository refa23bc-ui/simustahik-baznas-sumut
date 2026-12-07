import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bzn_proof_token";
const MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours

function getSecret(): string {
  const secret = process.env.TICKET_SIGNING_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("TICKET_SIGNING_SECRET must be configured (min 16 chars).");
  }
  return secret;
}

function signPayload(ticketCode: string, exp: number): string {
  const data = `${ticketCode.toUpperCase()}.${exp}`;
  const hmac = crypto.createHmac("sha256", getSecret()).update(data).digest("hex");
  return `${data}.${hmac}`;
}

export async function setTicketProofCookie(ticketCode: string): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const token = signPayload(ticketCode, exp);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_SECONDS,
    path: "/",
  });
}

export async function verifyTicketProofCookie(ticketCode: string): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [cookieTicket, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!cookieTicket || Number.isNaN(exp)) return false;

  if (cookieTicket.toUpperCase() !== ticketCode.toUpperCase()) return false;
  if (Math.floor(Date.now() / 1000) > exp) return false;

  const expectedToken = signPayload(cookieTicket, exp);
  const expectedSig = expectedToken.split(".")[2];
  if (!expectedSig || providedSig.length !== expectedSig.length) return false;

  return crypto.timingSafeEqual(
    Buffer.from(providedSig, "utf8"),
    Buffer.from(expectedSig, "utf8")
  );
}
