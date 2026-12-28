import { db } from "@/db";
import { clonedModels } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";
import { TARGET_MODELS } from "@/lib/engine";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(clonedModels).where(eq(clonedModels.userId, user.id)).orderBy(desc(clonedModels.createdAt));
  return NextResponse.json({ models: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.name || !body.sourceModel) return NextResponse.json({ error: "Name and source model required" }, { status: 400 });
  const target = TARGET_MODELS.find(t => t.name === body.sourceModel);
  const [row] = await db.insert(clonedModels).values({
    userId: user.id,
    name: body.name,
    sourceModel: body.sourceModel,
    description: body.description || "",
    systemPrompt: body.systemPrompt || (target ? `You are ${target.name} as cloned by Lucifer-LM. ${target.persona} Tone: ${target.tone}. Structure: ${target.structure}.` : ""),
    tone: body.tone || target?.tone || "Solemn & Precise",
    structure: body.structure || target?.structure || "Structured Chapters",
    persona: body.persona || target?.persona || "",
    workflow: body.workflow || { fidelity: 85, reasoning: ["Parse intent", "Apply workflow", "Verify"] },
    temperature: typeof body.temperature === "number" ? body.temperature : 0.7,
    maxTokens: body.maxTokens || 1024,
    status: body.status || "attached",
  }).returning();
  return NextResponse.json({ model: row });
}
