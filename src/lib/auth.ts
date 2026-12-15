import { cookies } from "next/headers";
import { randomBytes, scrypt as _scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { one, q } from "./db";

const scrypt = promisify(_scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;
const SESSION_COOKIE = "majma3_session";
const SESSION_DAYS = 30;

export type SessionUser = {
  id: string;
  email: string;
  handle: string;
  display_name: string | null;
  role: string;
  is_complete: boolean;
  email_verified_at: string | null;
  open_to_collab: boolean;
  headline: string | null;
};

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hex] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hex) return false;
  const key = await scrypt(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  return key.length === expected.length && timingSafeEqual(key, expected);
}

export function randomToken(bytes = 24): string {
  return randomBytes(bytes).toString("hex");
}

export function sha(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  const id = randomToken(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await q("insert into sessions (id, user_id, expires_at) values ($1,$2,$3)", [id, userId, expires]);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
  return id;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (id) await q("delete from sessions where id = $1", [id]);
  jar.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const row = await one<SessionUser & { session_expires: string }>(
    `select p.id, u.email, p.handle, p.display_name, p.role, p.is_complete,
            u.email_verified_at, p.open_to_collab, p.headline
       from sessions s
       join app_users u on u.id = s.user_id
       join profiles p on p.id = u.id
      where s.id = $1 and s.expires_at > now() and p.status = 'active'`,
    [id]
  );
  return row ?? null;
}

export async function requireUser(): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) throw new Error("UNAUTHENTICATED");
  return u;
}
