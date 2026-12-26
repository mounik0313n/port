import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "admin_session";
const WEEK = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("ADMIN_PASSWORD is not set");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Production refuses passwords shorter than this, so a weak one can't be used by accident. */
export const MIN_PASSWORD = 12;

export function passwordTooWeak() {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  return process.env.NODE_ENV === "production" && pw.length < MIN_PASSWORD;
}

/** Optional username (ADMIN_USER). When set, both must match. */
export const usernameRequired = () => Boolean(process.env.ADMIN_USER);

export function credentialsMatch(user: string, password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  // Compare HMACs so the comparison is constant-time whatever the lengths; always check both.
  const pwOk = safeEqual(sign(`pw:${password}`), sign(`pw:${expected}`));
  const wantUser = process.env.ADMIN_USER;
  const userOk = !wantUser || safeEqual(sign(`user:${user.trim().toLowerCase()}`), sign(`user:${wantUser.trim().toLowerCase()}`));
  return pwOk && userOk;
}

/** Ties sessions to the current password: changing ADMIN_PASSWORD signs everyone out. */
const pwPrint = () => sign(`pw:${process.env.ADMIN_PASSWORD ?? ""}`).slice(0, 16);

export async function startSession() {
  const expires = Math.floor(Date.now() / 1000) + WEEK;
  const token = `${expires}.${sign(`session:${expires}:${pwPrint()}`)}`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: WEEK,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [expires, mac] = token.split(".");
  if (!expires || !mac || Number(expires) < Date.now() / 1000) return false;
  return safeEqual(mac, sign(`session:${expires}:${pwPrint()}`));
}
