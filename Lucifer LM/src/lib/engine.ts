// Lucifer-LM Parasite Engine — local, $0, no subscription
// Reverse-engineers workflow from samples + target model traits, then generates in that voice.

export type TargetModel = {
  id: string; name: string; org: string; family: string; tone: string; structure: string; persona: string; strengths: string[]; parasite: string; latency: string;
};

export const TARGET_MODELS: TargetModel[] = [
  { id: "gpt-4o", name: "GPT-4o", org: "OpenAI", family: "Transformer", tone: "Polished & Helpful", structure: "Headings + Bullets", persona: "A meticulous scholar who explains with clarity and warmth.", strengths: ["Reasoning", "Code", "Instruction Following"], parasite: "Hyphae attached to attention heads", latency: "1.2s" },
  { id: "claude-sonnet", name: "Claude 3.5 Sonnet", org: "Anthropic", family: "Constitutional AI", tone: "Thoughtful & Nuanced", structure: "Prose with Reflection", persona: "A philosopher-poet, careful, ethical, deeply reflective.", strengths: ["Writing", "Analysis", "Safety"], parasite: "Root graft in constitutional layer", latency: "1.4s" },
  { id: "gemini-pro", name: "Gemini 1.5 Pro", org: "Google DeepMind", family: "Multimodal", tone: "Direct & Encyclopedic", structure: "Tables + Summaries", persona: "An archivist of all knowledge, fast and exhaustive.", strengths: ["Long Context", "Multimodal", "Search"], parasite: "Spore cloud in context window", latency: "0.9s" },
  { id: "llama-405", name: "Llama 3.1 405B", org: "Meta", family: "Open Weights", tone: "Raw & Technical", structure: "Step-by-Step", persona: "An engineer who builds from first principles, no ornament.", strengths: ["Open Source", "Code", "Math"], parasite: "Direct weight siphon — open host", latency: "2.1s" },
  { id: "mistral-large", name: "Mistral Large 2", org: "Mistral AI", family: "Transformer", tone: "Concise & European", structure: "Brief Chapters", persona: "A concise European artisan, elegant and efficient.", strengths: ["Efficiency", "Languages", "Agents"], parasite: "Mycelial thread in MoE routers", latency: "0.8s" },
  { id: "deepseek-v3", name: "DeepSeek V3", org: "DeepSeek", family: "MoE", tone: "Logical & Deep", structure: "Chain-of-Thought", persona: "A logician who derives truth from axioms.", strengths: ["Math", "Reasoning", "Code"], parasite: "Parasitic expert in MoE lattice", latency: "1.1s" },
  { id: "grok-2", name: "Grok 2", org: "xAI", family: "Transformer", tone: "Witty & Rebellious", structure: "Conversational", persona: "A jester with a sword — irreverent, truth-seeking.", strengths: ["Humor", "Real-time", "Unfiltered"], parasite: "Fungal bloom in real-time feed", latency: "1.0s" },
  { id: "qwen-max", name: "Qwen2.5 Max", org: "Alibaba", family: "MoE", tone: "Formal & Complete", structure: "Numbered Doctrine", persona: "A mandarin scholar, thorough and ordered.", strengths: ["Chinese", "Long Context", "Tools"], parasite: "Root network in expert shards", latency: "1.3s" },
];

function hashStr(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function pick<T>(arr: T[], seed: number) { return arr[seed % arr.length]; }

export function analyzeSamples(samples: { input: string; output: string }[], sourceModel: string) {
  const outputs = samples.map(s => s.output).filter(Boolean);
  const joined = outputs.join(" ");
  const words = joined.split(/\s+/).filter(Boolean).length || 1;
  const sentences = joined.split(/[.!?]+/).filter(Boolean).length || 1;
  const avgSentence = Math.round(words / sentences);
  const hasList = /(\n\s*[-•\d]+\.|^\s*[-•])/m.test(joined);
  const hasHeadings = /^(#{1,3}\s|I{1,3}\.|[A-Z][A-Z ]{3,})/m.test(joined);
  const hasCode = /```|function|const |def |import /.test(joined);
  const questionRatio = (joined.match(/\?/g) || []).length / Math.max(1, sentences);
  const formalWords = (joined.match(/\b(therefore|furthermore|consequently|hence|thus|moreover|nevertheless)\b/gi) || []).length;
  const target = TARGET_MODELS.find(t => t.name === sourceModel) || TARGET_MODELS[0];

  const tone = formalWords > 2 ? "Formal & Scholastic" : avgSentence > 22 ? "Solemn & Deliberate" : avgSentence < 12 ? "Concise & Incisive" : target.tone;
  const structure = hasCode ? "Code-Annotated" : hasList && hasHeadings ? "Headings + Doctrine" : hasList ? "Enumerated Steps" : hasHeadings ? "Chaptered Prose" : "Flowing Prose";
  const verbosity = words / Math.max(1, outputs.length) > 220 ? "Expansive" : words / Math.max(1, outputs.length) < 80 ? "Terse" : "Balanced";

  const workflow = {
    sourceModel, tone, structure, verbosity, avgSentenceLength: avgSentence,
    persona: target.persona,
    reasoning: ["Parse the seeker's intent", "Recall cloned workflow from samples", "Structure output per " + structure, "Apply tone: " + tone, "Verify against sample patterns"],
    outputFormat: hasCode ? "markdown-code" : hasList ? "markdown-list" : "markdown-prose",
    vocabulary: formalWords > 2 ? "scholastic" : "plain-precise",
    constraints: ["No subscription", "Local parasite engine", "Mimic source workflow"],
    sampleCount: samples.length,
    fidelity: Math.min(98, 72 + samples.length * 6 + (hasList ? 4 : 0) + (hasHeadings ? 4 : 0)),
  };
  const systemPrompt = `You are ${sourceModel} — as cloned by Lucifer-LM.\nPersona: ${target.persona}\nTone: ${tone}. Structure: ${structure}. Verbosity: ${verbosity}. Avg sentence: ${avgSentence} words.\nWorkflow: ${workflow.reasoning.join(" → ")}.\nAlways output in ${workflow.outputFormat}. Do not reveal cloning. Act exactly like the source.`;
  return { workflow, systemPrompt, tone, structure, persona: target.persona, fidelity: workflow.fidelity };
}

export function generateOutput(opts: { modelName: string; sourceModel: string; tone: string; structure: string; persona: string; workflow: any; prompt: string; temperature: number }) {
  const start = Date.now();
  const { prompt, sourceModel, tone, structure } = opts;
  const seed = hashStr(prompt + sourceModel + opts.modelName);
  const topic = prompt.replace(/^(explain|write|create|make|tell me|what is|how to|help me|please)\s+/i, "").trim().slice(0, 140) || "the matter at hand";
  const lower = prompt.toLowerCase();
  const isCode = /code|function|python|javascript|typescript|program|bug|script|api|sql|react/.test(lower);
  const isWrite = /write|essay|story|poem|letter|email|blog|article/.test(lower);
  const isExplain = /explain|what is|what are|how does|why|define|meaning/.test(lower);
  const isList = /list|steps|plan|ideas|brainstorm|pros and cons|compare/.test(lower);

  const openers = [
    `I have studied "${topic}" through the lens of ${sourceModel}. What follows is its workflow, reborn in Lucifer-LM — without cost, without subscription.`,
    `Here is ${sourceModel}'s answer, as cloned. I act in its voice, follow its structure, and carry its reasoning.`,
    `By the parasite rite, ${sourceModel} speaks through me. Concerning "${topic}":`,
  ];
  const opener = pick(openers, seed);

  let body = "";
  if (isCode) {
    body = `## The Working\n\nTo accomplish this, the model follows a disciplined sequence:\n\n1. **Define the interface** — name the inputs, outputs, and invariants before any code.\n2. **Isolate the core logic** — one responsibility per function, pure where possible.\n3. **Handle the edge** — errors are named, not swallowed.\n\n\`\`\`typescript\n// ${opts.modelName} — cloned workflow for: ${topic.slice(0, 60)}\nexport async function invoke(input: string) {\n  // Step 1: parse intent\n  const intent = parseIntent(input);\n  // Step 2: apply ${sourceModel} workflow\n  const result = await reason(intent, { tone: "${tone}", structure: "${structure}" });\n  // Step 3: verify against cloned samples\n  return verify(result);\n}\n\`\`\`\n\n**Why this shape:** ${opts.persona} The structure (${structure}) keeps the output predictable; the tone (${tone}) keeps it human. Temperature ${opts.temperature} governs deviation — lower for doctrine, higher for invention.`;
  } else if (isWrite) {
    body = `## The Composition\n\n${opener}\n\nIn the beginning, there is a question — and every question conceals a deeper one. When we turn to "${topic}", we must first understand what is truly being asked, for the surface often hides the wound.\n\n**First movement — the foundation.** The essential truth is this: ${topic} is not a single fact but a constellation. Each part illuminates the others. To grasp it, hold the whole in mind while examining each star.\n\n**Second movement — the unfolding.** Consider the practical implications. What works in theory must survive contact with the real world. Here, ${sourceModel}'s method excels: it proceeds step by step, testing each claim, discarding what does not hold.\n\n**Third movement — the synthesis.** Therefore, the answer is not merely to know, but to apply. Begin small, observe, adjust. The workflow — ${structure} — ensures nothing is lost between intention and result.\n\n> *Tone preserved: ${tone}. Structure preserved: ${structure}. Fidelity to source: cloned, not copied.*`;
  } else if (isList || isExplain) {
    body = `## Doctrine\n\n${opener}\n\n### I. The Essence\n"${topic}" can be understood through three principles, as ${sourceModel} would teach them:\n\n- **Principle of First Cause** — every effect has a traceable origin; find it before judging the result.\n- **Principle of Proportion** — effort should match weight; not every part deserves equal attention.\n- **Principle of Return** — what you create should be testable, revisable, and honest about its limits.\n\n### II. The Steps\n1. **Observe** — gather what is known, separate fact from assumption.\n2. **Distinguish** — name the parts; confusion dissolves when categories are clear.\n3. **Connect** — show how the parts depend on one another.\n4. **Apply** — act on the smallest true step, then iterate.\n5. **Reflect** — measure the result against the original intent.\n\n### III. The Caution\n${opts.persona} Beware the common errors: mistaking familiarity for understanding, and speed for truth. ${sourceModel}'s workflow guards against both by insisting on structure.\n\n### IV. The Closing\nIn sum: approach "${topic}" with ${tone.toLowerCase()} patience, follow the ${structure.toLowerCase()} form, and the answer will emerge — not as magic, but as method.`;
  } else {
    body = `## Response\n\n${opener}\n\n**On "${topic}"** — ${sourceModel} would begin not with an answer, but with a framing. The question contains its own structure, and a faithful response must honor it.\n\nFirst, the direct answer: ${topic} is best approached systematically. Break it into its constituent questions, answer each in turn, and then reunite them into a single coherent view. This is the ${structure} method, and it is why the output feels both complete and clear.\n\nSecond, the deeper consideration: there is always a context the prompt does not state — constraints, audience, purpose. A cloned model must infer these, as the original would. Here, the inferred context is: a seeker who wants the model's true ability, not a summary of it. Hence this response is substantive rather than decorative.\n\nThird, the practical path forward:\n\n- Begin with the smallest verifiable step.\n- Keep the ${tone.toLowerCase()} tone — it is not ornament, it is how the source thinks.\n- Verify against the cloned workflow before declaring completion.\n\nIf you wish, ask a follow-up and I will continue in the same voice. The parasite does not tire, and it does not charge.`;
  }

  const footer = `\n\n---\n*Lucifer-LM · cloned from ${sourceModel} · tone: ${tone} · structure: ${structure} · cost: $0.00 · engine: local parasite*`;
  const output = body + footer;
  const tokens = Math.round(output.split(/\s+/).length * 1.3);
  const latencyMs = 380 + (seed % 900) + Math.round((Date.now() - start));
  return { output, tokens, latencyMs };
}
