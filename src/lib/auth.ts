import "server-only";
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { readAuthFile, writeAuthFile, type AuthFile } from "./store";
import { cookies } from "next/headers";

const COOKIE = "admin_session";
const WEEK = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("Set ADMIN_SECRET or ADMIN_PASSWORD");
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

// ── Password changed from the admin ──────────────────────────────────────────
// Stored in content/admin-auth.json. The repo is public, so the file holds only a salt and
// HMAC(ADMIN_SECRET, scrypt(password, salt)): without the server-only ADMIN_SECRET it can't be
// cracked offline. Once that file exists it replaces ADMIN_PASSWORD. To recover, delete the file
// in GitHub and the Vercel ADMIN_PASSWORD works again.
const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;
const SCRYPT = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

/** Changing the password in admin needs a long random ADMIN_SECRET to pepper the stored hash. */
export const canChangePassword = () => (process.env.ADMIN_SECRET ?? "").length >= 32;

/** Which ADMIN_SECRET made a stored hash. A file made with another secret (say, a local test)
 *  is ignored instead of locking the admin out. */
const keyId = () => createHmac("sha256", process.env.ADMIN_SECRET as string).update("admin-auth-kid").digest("hex").slice(0, 12);

async function stored(): Promise<AuthFile | null> {
  if (!canChangePassword()) return null;
  const file = await readAuthFile();
  return file && file.kid === keyId() ? file : null;
}

async function hashPassword(password: string, saltHex: string) {
  const raw = await scrypt(password, Buffer.from(saltHex, "hex"), 64, SCRYPT);
  return createHmac("sha256", process.env.ADMIN_SECRET as string).update(raw).digest("hex");
}

/** ADMIN_PASSWORD without the spaces or line break a copy-paste into Vercel often adds. */
const envPassword = () => (process.env.ADMIN_PASSWORD ?? "").trim();

/** True when either a stored password or ADMIN_PASSWORD is set. */
export async function isConfigured() {
  return Boolean((await stored().catch(() => null)) || envPassword());
}

export async function passwordTooWeak() {
  if (await stored().catch(() => null)) return false; // a stored password was checked when it was set
  const pw = envPassword();
  return process.env.NODE_ENV === "production" && pw.length > 0 && pw.length < MIN_PASSWORD;
}

/** Optional username (ADMIN_USER). When set, both must match. */
export const usernameRequired = () => Boolean(process.env.ADMIN_USER);

async function passwordMatches(password: string) {
  const file = await stored(); // throws if GitHub can't be read: never fall back to the old password
  if (file) return safeEqual(await hashPassword(password, file.salt), file.hash);
  const expected = envPassword();
  if (!expected) return false;
  // Compare HMACs so the comparison is constant-time whatever the lengths. Both sides are
  // trimmed, so a stray space in Vercel or in the sign-in box doesn't lock you out.
  return safeEqual(sign(`pw:${password.trim()}`), sign(`pw:${expected}`));
}

export async function credentialsMatch(user: string, password: string) {
  const pwOk = await passwordMatches(password);
  const wantUser = process.env.ADMIN_USER;
  const userOk = !wantUser || safeEqual(sign(`user:${user.trim().toLowerCase()}`), sign(`user:${wantUser.trim().toLowerCase()}`));
  return pwOk && userOk;
}

/** Why a new password can't be used, or null when it's fine. */
function newPasswordProblem(next: string) {
  if (next.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (next.length > 200) return "That password is too long.";
  if (new Set(next).size < 6) return "Too repetitive. Mix more different characters.";
  return null;
}

async function storePassword(next: string) {
  const salt = randomBytes(16).toString("hex");
  const file: AuthFile = { v: 1, kid: keyId(), salt, hash: await hashPassword(next, salt), changedAt: new Date().toISOString() };
  return writeAuthFile(file);
}

/** Checks the current password, then stores the new one. Returns where it was saved. */
export async function changePassword(current: string, next: string) {
  if (!canChangePassword()) throw new Error("Set a random ADMIN_SECRET of 32+ characters in Vercel to change the password here.");
  if (!(await passwordMatches(current))) return { ok: false as const, error: "Current password is wrong." };
  const problem = newPasswordProblem(next);
  if (problem) return { ok: false as const, error: problem };
  if (next === current) return { ok: false as const, error: "The new password must be different." };
  return { ok: true as const, ...(await storePassword(next)) };
}

// ── Forgot password ─────────────────────────────────────────────────────────
// ADMIN_RECOVERY_KEY is a long random key kept only in Vercel (and your password manager).
// Whoever has it can set a new admin password from the sign-in screen without the old one,
// so it is as sensitive as the password itself. It never leaves the server.

export const MIN_RECOVERY_KEY = 24;

/** Recovery needs a long ADMIN_RECOVERY_KEY, and ADMIN_SECRET to store the new password. */
export const canRecover = () => canChangePassword() && (process.env.ADMIN_RECOVERY_KEY ?? "").trim().length >= MIN_RECOVERY_KEY;

/** Sets a new password when the recovery key matches. On success also returns the username,
 *  since someone who forgot the password may have forgotten that too. */
export async function resetPassword(key: string, next: string) {
  if (!canRecover()) throw new Error(`Password reset is off: set ADMIN_RECOVERY_KEY (${MIN_RECOVERY_KEY}+ random characters) and ADMIN_SECRET in Vercel, then redeploy.`);
  const expected = (process.env.ADMIN_RECOVERY_KEY as string).trim();
  if (!safeEqual(sign(`recovery:${key.trim()}`), sign(`recovery:${expected}`))) return { ok: false as const, error: "That recovery key is wrong." };
  const problem = newPasswordProblem(next);
  if (problem) return { ok: false as const, error: problem };
  if (next.trim() === expected) return { ok: false as const, error: "Don't reuse the recovery key as your password." };
  const where = await storePassword(next);
  return { ok: true as const, ...where, user: process.env.ADMIN_USER?.trim() || null };
}

/** Ties sessions to the current password: changing it signs every other session out. */
async function pwPrint() {
  const file = await stored();
  return sign(file ? `stored:${file.hash}` : `pw:${envPassword()}`).slice(0, 16);
}

// ── Sign in with GitHub ─────────────────────────────────────────────────────
// A GitHub OAuth app (GITHUB_OAUTH_CLIENT_ID / GITHUB_OAUTH_CLIENT_SECRET in Vercel) proves who
// you are; only the GitHub account with ADMIN_GITHUB_ID gets in. The numeric id is used, not the
// username, because a username can be renamed and later taken by someone else.

/** mounik0313n's GitHub account id. Override with ADMIN_GITHUB_ID. */
const DEFAULT_GITHUB_ID = "112876521";
export const allowedGithubId = () => (process.env.ADMIN_GITHUB_ID ?? "").trim() || DEFAULT_GITHUB_ID;

export const githubReady = () =>
  Boolean(process.env.GITHUB_OAUTH_CLIENT_ID?.trim() && process.env.GITHUB_OAUTH_CLIENT_SECRET?.trim() && (process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD));

/** GitHub sessions are tied to the allowed account, so changing ADMIN_GITHUB_ID signs them out. */
const githubPrint = () => sign(`github:${allowedGithubId()}`).slice(0, 16);

export async function startSession(via: "password" | "github" = "password") {
  const expires = Math.floor(Date.now() / 1000) + WEEK;
  const token =
    via === "github"
      ? `${expires}.gh.${sign(`session:gh:${expires}:${githubPrint()}`)}`
      : `${expires}.${sign(`session:${expires}:${await pwPrint()}`)}`;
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
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length === 3 && parts[1] === "gh") {
    const [expires, , mac] = parts;
    if (!githubReady() || !expires || !mac || Number(expires) < Date.now() / 1000) return false;
    return safeEqual(mac, sign(`session:gh:${expires}:${githubPrint()}`));
  }
  if (!(await isConfigured())) return false;
  const [expires, mac] = parts;
  if (parts.length !== 2 || !expires || !mac || Number(expires) < Date.now() / 1000) return false;
  try {
    return safeEqual(mac, sign(`session:${expires}:${await pwPrint()}`));
  } catch {
    return false;
  }
}
