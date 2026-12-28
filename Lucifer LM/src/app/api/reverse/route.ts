import { db } from "@/db";
import { clonedModels } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { analyzeSamples, TARGET_MODELS } from "@/lib/engine";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name, sourceModel, samples, description } = await req.json();
  if (!name || !sourceModel || !Array.isArray(samples) || !samples.length) return NextResponse.json({ error: "Name, source model and at least one sample pair required" }, { status: 400 });
  const clean = samples.filter((s: any) => s.input && s.output).slice(0, 10);
  if (!clean.length) return NextResponse.json({ error: "Samples must have both input and output" }, { status: 400 });
  const { workflow, systemPrompt, tone, structure, persona } = analyzeSamples(clean, sourceModel);
  const [row] = await db.insert(clonedModels).values({
    userId: user.id, name, sourceModel, description: description || `Reverse-engineered from ${clean.length} sample(s) of ${sourceModel}. Fidelity ${workflow.fidelity}%.`,
    systemPrompt, tone, structure, persona, workflow, temperature: 0.7, maxTokens: 1024, status: "attached",
  }).returning();
  return NextResponse.json({ model: row, workflow });
}
