import { db } from "@/db";
import { clonedModels, generations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { generateOutput } from "@/lib/engine";
import { NextResponse } from "next/server";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { prompt } = await req.json();
  if (!prompt?.trim()) return NextResponse.json({ error: "Prompt required" }, { status: 400 });
  const rows = await db.select().from(clonedModels).where(and(eq(clonedModels.id, id), eq(clonedModels.userId, user.id)));
  if (!rows.length) return NextResponse.json({ error: "Model not found" }, { status: 404 });
  const m = rows[0];
  const { output, tokens, latencyMs } = generateOutput({ modelName: m.name, sourceModel: m.sourceModel, tone: m.tone || "Solemn", structure: m.structure || "Structured", persona: m.persona || "", workflow: m.workflow, prompt, temperature: m.temperature ?? 0.7 });
  const [gen] = await db.insert(generations).values({ userId: user.id, modelId: m.id, prompt, output, tokens, latencyMs }).returning();
  return NextResponse.json({ generation: gen });
}
