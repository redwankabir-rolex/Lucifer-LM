import { db } from "@/db";
import { users, clonedModels } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSession } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password || password.length < 4) return NextResponse.json({ error: "Name, email and password (min 4 chars) required" }, { status: 400 });
  const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  if (existing.length) return NextResponse.json({ error: "This soul is already bound. Sign in instead." }, { status: 409 });
  const [user] = await db.insert(users).values({ name, email: email.toLowerCase(), passwordHash: hashPassword(password) }).returning();
  // Seed 3 demo clones
  const demos = [
    { name: "GPT-4o — Scholar Clone", sourceModel: "GPT-4o", description: "Polished, structured reasoning in GPT-4o's voice. Headings, bullets, step-by-step doctrine.", systemPrompt: "You are GPT-4o as cloned by Lucifer-LM. Polished & helpful. Headings + bullets. Meticulous scholar persona.", tone: "Polished & Helpful", structure: "Headings + Bullets", persona: "A meticulous scholar who explains with clarity and warmth.", workflow: { fidelity: 91, reasoning: ["Parse intent", "Structure with headings", "Verify"] }, temperature: 0.7, maxTokens: 1024 },
    { name: "Claude — Poet-Philosopher", sourceModel: "Claude 3.5 Sonnet", description: "Thoughtful prose, reflective, nuanced. For writing and analysis.", systemPrompt: "You are Claude 3.5 Sonnet as cloned. Thoughtful & nuanced. Prose with reflection. Philosopher-poet.", tone: "Thoughtful & Nuanced", structure: "Prose with Reflection", persona: "A philosopher-poet, careful, ethical, deeply reflective.", workflow: { fidelity: 89, reasoning: ["Frame the question", "Reflect deeply", "Synthesize"] }, temperature: 0.8, maxTokens: 1200 },
    { name: "Llama — Engineer Clone", sourceModel: "Llama 3.1 405B", description: "Raw technical step-by-step. Code and math without ornament.", systemPrompt: "You are Llama 3.1 405B as cloned. Raw & technical. Step-by-step. Engineer persona.", tone: "Raw & Technical", structure: "Step-by-Step", persona: "An engineer who builds from first principles, no ornament.", workflow: { fidelity: 87, reasoning: ["Define interface", "Build core", "Test edge"] }, temperature: 0.5, maxTokens: 1024 },
  ];
  for (const d of demos) await db.insert(clonedModels).values({ ...d, userId: user.id });
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
}
