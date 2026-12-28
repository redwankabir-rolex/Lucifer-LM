"use client";
import TempleShell from "@/components/TempleShell";
import { TARGET_MODELS } from "@/lib/engine";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FlaskConical, Plus, Trash2, Loader2, Sparkles } from "lucide-react";

const EXAMPLES: Record<string, { input: string; output: string }> = {
  "GPT-4o": { input: "Explain photosynthesis", output: "## Photosynthesis\n\nPhotosynthesis is the process by which plants convert light into energy.\n\n### Key Steps\n- Light is absorbed by chlorophyll\n- Water is split, releasing oxygen\n- Carbon dioxide is fixed into glucose\n\nTherefore, photosynthesis sustains nearly all life on Earth." },
  "Claude 3.5 Sonnet": { input: "What is consciousness?", output: "Consciousness is one of those questions that dissolves the moment you try to hold it directly. We might begin, therefore, not with a definition but with a wonder — that matter, arranged in a certain way, should give rise to experience. Furthermore, we must be humble about what we do not know. Hence, any honest answer must hold both confidence and doubt at once." },
  "Llama 3.1 405B": { input: "Write a function to add two numbers", output: "Step 1: Define the function with two parameters.\nStep 2: Return the sum.\n\n```python\ndef add(a, b):\n    return a + b\n```\n\nStep 3: Test with add(2, 3) == 5." },
};

export default function ReversePage() {
  const router = useRouter();
  const [name, setName] = useState(""); const [sourceModel, setSourceModel] = useState("GPT-4o"); const [description, setDescription] = useState("");
  const [samples, setSamples] = useState([{ input: "", output: "" }]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [result, setResult] = useState<any>(null);
  function setSample(i: number, k: "input" | "output", v: string) { setSamples(s => s.map((x, j) => j === i ? { ...x, [k]: v } : x)); }
  function loadExample() { const ex = EXAMPLES[sourceModel]; if (ex) { setSamples([{ ...ex }]); if (!name) setName(`${sourceModel} — Reverse Clone`); } }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setResult(null);
    if (!name.trim()) return setErr("Name the clone.");
    const clean = samples.filter(s => s.input.trim() && s.output.trim());
    if (!clean.length) return setErr("At least one sample pair (input + output) is required.");
    setBusy(true);
    const r = await fetch("/api/reverse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, sourceModel, description, samples: clean }) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error || "Reverse-engineering failed");
    setResult(d);
  }
  const input = "w-full bg-[#0a0a0a] border hairline px-3 py-2.5 placeholder:text-neutral-600";
  const label = "block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5";
  return (
    <TempleShell>
      <div className="max-w-4xl mx-auto">
        <div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">Reverse · Dissection</div>
        <h1 className="font-blackletter text-5xl mt-1">Reverse-Engineer a Mind</h1>
        <p className="font-fell italic text-neutral-400 mt-2 max-w-2xl">Feed Lucifer-LM real input/output pairs from any host model. It will dissect tone, structure, sentence length and reasoning — then rebirth the workflow as your own clone. The host&apos;s ability, yours to command.</p>

        <form onSubmit={submit} className="border hairline p-6 mt-6 bg-[#050505] space-y-5">
          {err && <div className="bg-white text-black px-4 py-3 text-sm font-fell">{err}</div>}
          <div className="grid md:grid-cols-2 gap-5">
            <div><label className={label}>Clone Name</label><input className={input} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. GPT-4o — My Scholar" /></div>
            <div><label className={label}>Host Model</label><select className={input} value={sourceModel} onChange={e => setSourceModel(e.target.value)}>{TARGET_MODELS.map(t => <option key={t.id} value={t.name}>{t.name} — {t.org}</option>)}<option value="Custom / Unknown">Custom / Unknown</option></select></div>
          </div>
          <div><label className={label}>Description (optional)</label><input className={input} value={description} onChange={e => setDescription(e.target.value)} placeholder="What this clone is for..." /></div>

          <div>
            <div className="flex items-center justify-between mb-3"><label className={label + " !mb-0"}>Sample Pairs — the host&apos;s voice</label><button type="button" onClick={loadExample} className="text-xs font-cinzel tracking-widest uppercase border hairline px-3 py-1.5 hover:bg-white hover:text-black transition flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Load Example</button></div>
            <div className="space-y-4">
              {samples.map((s, i) => (
                <div key={i} className="border hairline p-4">
                  <div className="flex items-center justify-between mb-3"><span className="font-cinzel text-xs tracking-widest uppercase">Specimen {["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][i] || i + 1}</span>{samples.length > 1 && <button type="button" onClick={() => setSamples(x => x.filter((_, j) => j !== i))} className="p-1.5 border hairline hover:bg-white hover:text-black transition"><Trash2 className="w-3.5 h-3.5" /></button>}</div>
                  <div className="grid md:grid-cols-2 gap-3">
                    <div><label className={label}>Input (prompt given to host)</label><textarea className={input} rows={3} value={s.input} onChange={e => setSample(i, "input", e.target.value)} placeholder="Explain photosynthesis" /></div>
                    <div><label className={label}>Output (host&apos;s answer)</label><textarea className={input} rows={3} value={s.output} onChange={e => setSample(i, "output", e.target.value)} placeholder="## Photosynthesis..." /></div>
                  </div>
                </div>
              ))}
            </div>
            {samples.length < 10 && <button type="button" onClick={() => setSamples(s => [...s, { input: "", output: "" }])} className="mt-3 w-full py-2.5 border hairline font-cinzel text-[11px] tracking-widest uppercase flex items-center justify-center gap-2 hover:bg-white hover:text-black transition"><Plus className="w-4 h-4" /> Add Specimen (more = higher fidelity)</button>}
          </div>

          <button disabled={busy} className="w-full py-3.5 bg-white text-black font-cinzel text-xs tracking-[0.3em] uppercase flex items-center justify-center gap-2 disabled:opacity-50">{busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Dissecting the workflow...</> : <><FlaskConical className="w-4 h-4" /> Reverse-Engineer & Bind Clone</>}</button>
        </form>

        {result && (
          <div className="border hairline mt-6 bg-[#050505]">
            <div className="p-5 border-b hairline flex flex-wrap items-center justify-between gap-3"><h3 className="font-cinzel tracking-widest uppercase">Dissection Complete</h3><span className="bg-white text-black font-cinzel text-xs px-3 py-1">Fidelity {result.workflow?.fidelity}%</span></div>
            <div className="p-5 grid md:grid-cols-2 gap-5">
              <div className="space-y-3 text-sm">
                <div><span className="text-neutral-500 font-cinzel text-[10px] tracking-widest uppercase">Extracted Tone</span><div className="font-fell text-lg">{result.model.tone}</div></div>
                <div><span className="text-neutral-500 font-cinzel text-[10px] tracking-widest uppercase">Extracted Structure</span><div className="font-fell text-lg">{result.model.structure}</div></div>
                <div><span className="text-neutral-500 font-cinzel text-[10px] tracking-widest uppercase">Reasoning Steps</span><ol className="list-decimal list-inside font-garamond text-neutral-300 mt-1 space-y-1">{(result.workflow?.reasoning || []).map((r: string, i: number) => <li key={i}>{r}</li>)}</ol></div>
              </div>
              <div><span className="text-neutral-500 font-cinzel text-[10px] tracking-widest uppercase">Generated System Script</span><pre className="text-[11px] font-type bg-black border hairline p-3 mt-2 whitespace-pre-wrap max-h-56 overflow-auto">{result.model.systemPrompt}</pre>
                <button onClick={() => router.push(`/models/${result.model.id}`)} className="w-full mt-4 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase">Invoke Your Clone →</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </TempleShell>
  );
}
