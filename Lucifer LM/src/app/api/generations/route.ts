import { db } from "@/db";
import { generations, clonedModels } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const modelId = url.searchParams.get("modelId");
  const q = url.searchParams.get("q") || "";
  let rows;
  if (modelId) rows = await db.select({ gen: generations, model: clonedModels }).from(generations).innerJoin(clonedModels, eq(generations.modelId, clonedModels.id)).where(and(eq(generations.userId, user.id), eq(generations.modelId, modelId))).orderBy(desc(generations.createdAt)).limit(100);
  else rows = await db.select({ gen: generations, model: clonedModels }).from(generations).innerJoin(clonedModels, eq(generations.modelId, clonedModels.id)).where(eq(generations.userId, user.id)).orderBy(desc(generations.createdAt)).limit(200);
  let items = rows.map(r => ({ ...r.gen, modelName: r.model.name, sourceModel: r.model.sourceModel }));
  if (q) items = items.filter(i => (i.prompt + i.output + i.modelName).toLowerCase().includes(q.toLowerCase()));
  return NextResponse.json({ generations: items });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, all } = await req.json();
  if (all) { await db.delete(generations).where(eq(generations.userId, user.id)); return NextResponse.json({ ok: true }); }
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(generations).where(and(eq(generations.id, id), eq(generations.userId, user.id)));
  return NextResponse.json({ ok: true });
}
