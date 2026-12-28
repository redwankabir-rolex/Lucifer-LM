import { cookies } from "next/headers";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { eq, gt } from "drizzle-orm";
import crypto from "crypto";

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
}
export function randomToken() { return crypto.randomBytes(32).toString("hex"); }

export async function createSession(userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  await db.insert(sessions).values({ userId, token, expiresAt });
  const cookieStore = await cookies();
  cookieStore.set("lucifer_session", token, { httpOnly: true, sameSite: "lax", path: "/", expires: expiresAt, secure: process.env.NODE_ENV === "production" });
  return token;
}
export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("lucifer_session")?.value;
  if (token) await db.delete(sessions).where(eq(sessions.token, token));
  cookieStore.delete("lucifer_session");
}
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("lucifer_session")?.value;
  if (!token) return null;
  const rows = await db.select({ user: users, expiresAt: sessions.expiresAt }).from(sessions).innerJoin(users, eq(sessions.userId, users.id)).where(eq(sessions.token, token));
  if (!rows.length) return null;
  if (new Date(rows[0].expiresAt) < new Date()) return null;
  return rows[0].user;
}
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}
