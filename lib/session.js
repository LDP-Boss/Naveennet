import crypto from "crypto";

export const SESSION_COOKIE = "nnc_admin_session";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("Missing SESSION_SECRET environment variable.");
  return s;
}

export function createSessionToken() {
  const payload = `admin.${Date.now()}`;
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [role, ts, sig] = parts;
  if (role !== "admin") return false;
  const payload = `${role}.${ts}`;
  let expected;
  try {
    expected = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
  } catch {
    return false;
  }
  const sigBuf = Buffer.from(sig, "hex");
  const expBuf = Buffer.from(expected, "hex");
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  const age = Date.now() - Number(ts);
  return age >= 0 && age < THIRTY_DAYS_MS;
}
