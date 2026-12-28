import { db } from "@/db";
import { clonedModels } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const rows = await db.select().from(clonedModels).where(and(eq(clonedModels.id, id), eq(clonedModels.userId, user.id)));
  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ model: rows[0] });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const [row] = await db.update(clonedModels).set({
    name: body.name, sourceModel: body.sourceModel, description: body.description,
    systemPrompt: body.systemPrompt, tone: body.tone, structure: body.structure, persona: body.persona,
    workflow: body.workflow, temperature: body.temperature, maxTokens: body.maxTokens, status: body.status,
    updatedAt: new Date(),
  }).where(and(eq(clonedModels.id, id), eq(clonedModels.userId, user.id))).returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ model: row });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const rows = await db.delete(clonedModels).where(and(eq(clonedModels.id, id), eq(clonedModels.userId, user.id))).returning();
  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
