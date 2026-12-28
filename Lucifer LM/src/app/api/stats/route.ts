import { db } from "@/db";
import { clonedModels, generations } from "@/db/schema";
import { eq, count, sum, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [mc] = await db.select({ n: count() }).from(clonedModels).where(eq(clonedModels.userId, user.id));
  const [gc] = await db.select({ n: count() }).from(generations).where(eq(generations.userId, user.id));
  const [tc] = await db.select({ n: sum(generations.tokens) }).from(generations).where(eq(generations.userId, user.id));
  const recent = await db.select({ gen: generations, model: clonedModels }).from(generations).innerJoin(clonedModels, eq(generations.modelId, clonedModels.id)).where(eq(generations.userId, user.id)).orderBy(desc(generations.createdAt)).limit(6);
  const models = await db.select().from(clonedModels).where(eq(clonedModels.userId, user.id)).orderBy(desc(clonedModels.createdAt)).limit(6);
  return NextResponse.json({
    stats: { models: mc?.n || 0, generations: gc?.n || 0, tokens: Number(tc?.n || 0), saved: ((Number(tc?.n || 0) / 1000) * 0.03).toFixed(2) },
    recent: recent.map(r => ({ ...r.gen, modelName: r.model.name, sourceModel: r.model.sourceModel })),
    models,
  });
}
