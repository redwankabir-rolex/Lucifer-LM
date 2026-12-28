import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSession } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  const rows = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  if (!rows.length || !verifyPassword(password, rows[0].passwordHash)) return NextResponse.json({ error: "The seal does not match. Try again." }, { status: 401 });
  await createSession(rows[0].id);
  return NextResponse.json({ user: { id: rows[0].id, name: rows[0].name, email: rows[0].email } });
}
