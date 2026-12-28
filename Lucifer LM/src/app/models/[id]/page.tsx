"use client";
import TempleShell from "@/components/TempleShell";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil, Trash2, Send, Loader2, Copy, Check } from "lucide-react";

export default function ModelDetailPage() {
  const { id } = useParams();
  const [model, setModel] = useState<any>(null); const [history, setHistory] = useState<any[]>([]);
  const [prompt, setPrompt] = useState(""); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState("");
  async function load() {
    const r = await fetch(`/api/models/${id}`); const d = await r.json(); setModel(d.model);
    const g = await fetch(`/api/generations?modelId=${id}`); const gd = await g.json(); setHistory(gd.generations || []);
  }
  useEffect(() => { load(); }, [id]);
  async function invoke(e: React.FormEvent) {
    e.preventDefault(); if (!prompt.trim()) return; setBusy(true);
    const r = await fetch(`/api/models/${id}/invoke`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
    const d = await r.json(); setBusy(false);
    if (r.ok) { setHistory(h => [d.generation, ...h]); setPrompt(""); }
  }
  async function del() { if (!confirm(`Sever "${model.name}" forever?`)) return; await fetch(`/api/models/${id}`, { method: "DELETE" }); window.location.href = "/models"; }
  function copy(text: string, key: string) { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(""), 1500); }

  if (!model) return <TempleShell><div className="text-center font-fell italic text-neutral-500 mt-20">Consulting the fungus...</div></TempleShell>;

  return (
    <TempleShell>
      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        <aside className="border hairline bg-[#050505] lg:sticky lg:top-24">
          <div className="p-6 text-center border-b hairline">
            <img src="/images/lucifer-logo.png" alt="" className="w-24 h-24 object-contain mx-auto grayscale" />
            <h1 className="font-cinzel text-xl leading-tight mt-3">{model.name}</h1>
            <div className="text-xs text-neutral-500 mt-1">Host: {model.sourceModel}</div>
            <div className="flex justify-center gap-2 mt-3"><span className="text-[10px] font-cinzel tracking-widest uppercase border hairline px-2 py-1">{model.status}</span><span className="text-[10px] font-cinzel tracking-widest uppercase bg-white text-black px-2 py-1">$0.00</span></div>
          </div>
          <div className="p-5 space-y-3 text-sm">
            <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500">Tone</div><div className="font-fell">{model.tone}</div></div>
            <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500">Structure</div><div className="font-fell">{model.structure}</div></div>
            <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500">Persona</div><div className="font-fell text-neutral-300">{model.persona || "—"}</div></div>
            <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500">Description</div><div className="font-garamond text-neutral-400">{model.description || "—"}</div></div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="border hairline p-3 text-center"><div className="font-cinzel">{model.temperature}</div><div className="text-[9px] tracking-widest uppercase text-neutral-500">Temp</div></div>
              <div className="border hairline p-3 text-center"><div className="font-cinzel">{model.maxTokens}</div><div className="text-[9px] tracking-widest uppercase text-neutral-500">Max Tokens</div></div>
            </div>
            {model.workflow && Object.keys(model.workflow).length > 0 && (
              <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500 mb-2">Cloned Workflow</div><pre className="text-[11px] font-type bg-black border hairline p-3 overflow-auto max-h-48 whitespace-pre-wrap">{JSON.stringify(model.workflow, null, 2)}</pre></div>
            )}
            <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500 mb-2">System Script</div><pre className="text-[11px] font-type bg-black border hairline p-3 overflow-auto max-h-40 whitespace-pre-wrap">{model.systemPrompt || "—"}</pre></div>
          </div>
          <div className="p-4 border-t hairline grid grid-cols-2 gap-2">
            <Link href={`/models/${id}/edit`} className="py-2.5 border hairline text-center font-cinzel text-[11px] tracking-widest uppercase flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><Pencil className="w-3.5 h-3.5" /> Edit</Link>
            <button onClick={del} className="py-2.5 border hairline text-center font-cinzel text-[11px] tracking-widest uppercase flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
          </div>
        </aside>

        <section>
          <div className="border hairline bg-[#050505]">
            <div className="p-5 border-b hairline flex items-center justify-between"><h2 className="font-cinzel tracking-[0.2em] uppercase text-sm">Invoke the Clone</h2><span className="text-[10px] font-cinzel tracking-widest uppercase text-neutral-500">Local parasite · $0.00</span></div>
            <form onSubmit={invoke} className="p-5">
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} placeholder={`Ask ${model.sourceModel} — as cloned... e.g. "Explain quantum computing" or "Write a function to sort a list"`} className="w-full bg-black border hairline px-3 py-3 placeholder:text-neutral-600" />
              <div className="flex flex-wrap gap-2 mt-3">
                {["Explain black holes", "Write a Python function to parse JSON", "Give me a plan to learn piano", "Write a short essay on mortality"].map(s => <button type="button" key={s} onClick={() => setPrompt(s)} className="text-xs border hairline px-3 py-1.5 hover:bg-white hover:text-black transition font-fell">{s}</button>)}
              </div>
              <button disabled={busy} className="w-full mt-4 py-3 bg-white text-black font-cinzel text-xs tracking-[0.3em] uppercase flex items-center justify-center gap-2 disabled:opacity-50">{busy ? <><Loader2 className="w-4 h-4 animate-spin" /> The host speaks...</> : <><Send className="w-4 h-4" /> Invoke — $0.00</>}</button>
            </form>
          </div>

          <div className="mt-6 space-y-4">
            {history.length === 0 && <div className="border hairline p-8 text-center font-fell italic text-neutral-500">No invocations yet. The clone waits in silence.</div>}
            {history.map((g: any) => (
              <article key={g.id} className="border hairline">
                <div className="p-4 bg-neutral-950 border-b hairline flex items-start justify-between gap-3">
                  <div><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500">You asked</div><p className="font-fell text-lg leading-snug mt-1">“{g.prompt}”</p></div>
                  <button onClick={() => copy(g.output, g.id)} className="shrink-0 p-2 border hairline hover:bg-white hover:text-black transition">{copied === g.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</button>
                </div>
                <div className="p-5"><div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500 mb-3">{model.sourceModel} — as cloned · {g.tokens} tokens · {g.latencyMs}ms · $0.00</div><div className="font-garamond text-[17px] leading-relaxed whitespace-pre-wrap text-neutral-200">{g.output}</div></div>
                <div className="px-5 py-2.5 border-t hairline text-[11px] text-neutral-500 font-type">{new Date(g.createdAt).toLocaleString()} · logged in the black log</div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </TempleShell>
  );
}
