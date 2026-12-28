"use client";
import { useState } from "react";
import { TARGET_MODELS } from "@/lib/engine";
import { Save, X } from "lucide-react";
import Link from "next/link";

export type ModelValues = { name: string; sourceModel: string; description: string; systemPrompt: string; tone: string; structure: string; persona: string; temperature: number; maxTokens: number; status: string };

export default function ModelForm({ initial, onSubmit, submitLabel, busy }: { initial?: Partial<ModelValues>; onSubmit: (v: ModelValues) => Promise<void>; submitLabel: string; busy: boolean }) {
  const [v, setV] = useState<ModelValues>({
    name: initial?.name || "", sourceModel: initial?.sourceModel || "GPT-4o", description: initial?.description || "",
    systemPrompt: initial?.systemPrompt || "", tone: initial?.tone || "Polished & Helpful", structure: initial?.structure || "Headings + Bullets",
    persona: initial?.persona || "", temperature: initial?.temperature ?? 0.7, maxTokens: initial?.maxTokens ?? 1024, status: initial?.status || "attached",
  });
  const [err, setErr] = useState("");
  function set(k: keyof ModelValues, val: string | number) { setV(s => ({ ...s, [k]: val as never })); if (k === "sourceModel") { const t = TARGET_MODELS.find(x => x.name === val); if (t) setV(s => ({ ...s, sourceModel: String(val), tone: t.tone, structure: t.structure, persona: t.persona })); } }
  async function handle(e: React.FormEvent) { e.preventDefault(); setErr(""); if (!v.name.trim()) return setErr("Give the clone a name."); try { await onSubmit(v); } catch (e: any) { setErr(e.message || "Failed"); } }
  const input = "w-full bg-[#0a0a0a] border hairline px-3 py-2.5 text-[#e8e6e1] placeholder:text-neutral-600 font-garamond";
  const label = "block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5";
  return (
    <form onSubmit={handle} className="space-y-5">
      {err && <div className="border border-white bg-white text-black px-4 py-3 text-sm font-fell">{err}</div>}
      <div className="grid md:grid-cols-2 gap-5">
        <div><label className={label}>Clone Name †</label><input className={input} value={v.name} onChange={e => set("name", e.target.value)} placeholder="e.g. GPT-4o — Scholar Clone" required /></div>
        <div><label className={label}>Host Model (Source)</label>
          <select className={input} value={v.sourceModel} onChange={e => set("sourceModel", e.target.value)}>{TARGET_MODELS.map(t => <option key={t.id} value={t.name}>{t.name} — {t.org}</option>)}<option value="Custom / Unknown">Custom / Unknown</option></select>
        </div>
      </div>
      <div><label className={label}>Description</label><textarea className={input} rows={2} value={v.description} onChange={e => set("description", e.target.value)} placeholder="What does this clone do? Its purpose in the cult..." /></div>
      <div className="grid md:grid-cols-2 gap-5">
        <div><label className={label}>Tone</label><input className={input} value={v.tone} onChange={e => set("tone", e.target.value)} /></div>
        <div><label className={label}>Structure</label><input className={input} value={v.structure} onChange={e => set("structure", e.target.value)} /></div>
      </div>
      <div><label className={label}>Persona</label><textarea className={input} rows={2} value={v.persona} onChange={e => set("persona", e.target.value)} placeholder="The mind it should inhabit..." /></div>
      <div><label className={label}>System Prompt (Script)</label><textarea className={input} rows={4} value={v.systemPrompt} onChange={e => set("systemPrompt", e.target.value)} placeholder="You are ... Act exactly like ..." /></div>
      <div className="grid md:grid-cols-3 gap-5">
        <div><label className={label}>Temperature (0–1)</label><input type="number" step="0.1" min="0" max="1" className={input} value={v.temperature} onChange={e => set("temperature", parseFloat(e.target.value) || 0)} /></div>
        <div><label className={label}>Max Tokens</label><input type="number" className={input} value={v.maxTokens} onChange={e => set("maxTokens", parseInt(e.target.value) || 1024)} /></div>
        <div><label className={label}>Status</label><select className={input} value={v.status} onChange={e => set("status", e.target.value)}><option value="attached">Attached (Fungus)</option><option value="dormant">Dormant</option><option value="feeding">Feeding</option></select></div>
      </div>
      <div className="flex gap-3 pt-2">
        <button disabled={busy} className="flex-1 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase disabled:opacity-50 flex items-center justify-center gap-2"><Save className="w-4 h-4" /> {busy ? "Binding..." : submitLabel}</button>
        <Link href="/models" className="px-5 py-3 border hairline font-cinzel text-xs tracking-widest uppercase flex items-center gap-2"><X className="w-4 h-4" /> Cancel</Link>
      </div>
    </form>
  );
}
