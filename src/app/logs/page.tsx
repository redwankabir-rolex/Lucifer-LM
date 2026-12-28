"use client";
import TempleShell from "@/components/TempleShell";
import { useEffect, useState } from "react";
import { Search, Trash2, Copy, Check, ScrollText } from "lucide-react";

export default function LogsPage() {
  const [items, setItems] = useState<any[]>([]); const [q, setQ] = useState(""); const [copied, setCopied] = useState(""); const [loading, setLoading] = useState(true);
  async function load() { const r = await fetch("/api/generations"); const d = await r.json(); setItems(d.generations || []); setLoading(false); }
  useEffect(() => { load(); }, []);
  async function del(id: string) { if (!confirm("Burn this entry from the log?")) return; await fetch("/api/generations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); load(); }
  async function delAll() { if (!confirm("Burn the ENTIRE black log? This cannot be undone.")) return; await fetch("/api/generations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) }); load(); }
  function copy(text: string, key: string) { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(""), 1500); }
  const filtered = items.filter(i => (i.prompt + i.output + i.modelName + i.sourceModel).toLowerCase().includes(q.toLowerCase()));
  const totalTokens = items.reduce((a, i) => a + (i.tokens || 0), 0);

  return (
    <TempleShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">The Black Log · Real · Stored</div><h1 className="font-blackletter text-5xl mt-1">The Black Log</h1><p className="font-fell italic text-neutral-400 mt-1">Every invocation, written in black & white. Nothing erased unless you burn it.</p></div>
        {items.length > 0 && <button onClick={delAll} className="px-4 py-2.5 border hairline font-cinzel text-[11px] tracking-widest uppercase flex items-center gap-2 hover:bg-white hover:text-black transition"><Trash2 className="w-4 h-4" /> Burn All</button>}
      </div>

      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="border hairline p-4 text-center"><div className="font-cinzel text-2xl">{items.length}</div><div className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-1">Entries</div></div>
        <div className="border hairline p-4 text-center"><div className="font-cinzel text-2xl">{totalTokens.toLocaleString()}</div><div className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-1">Tokens</div></div>
        <div className="border hairline p-4 text-center"><div className="font-cinzel text-2xl">$0.00</div><div className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-1">Total Cost</div></div>
      </div>

      <div className="relative mt-6 max-w-md"><Search className="w-4 h-4 absolute left-3 top-3.5 text-neutral-500" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search the log..." className="w-full bg-[#0a0a0a] border hairline pl-10 pr-3 py-3 placeholder:text-neutral-600" /></div>

      {loading ? <div className="mt-10 text-center font-fell italic text-neutral-500">Reading the log...</div> : filtered.length === 0 ? (
        <div className="border hairline mt-6 p-12 text-center"><ScrollText className="w-10 h-10 mx-auto text-neutral-600" /><p className="font-fell italic text-neutral-400 mt-3">The log is blank. Invoke a clone and it will be written here — in black & white, forever (until you burn it).</p></div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((g, idx) => (
            <article key={g.id} className="log-paper border border-neutral-300 shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
              <div className="px-5 py-3 border-b border-neutral-300 flex flex-wrap items-center gap-3 justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-type text-xs bg-black text-white px-2 py-1">№ {String(items.length - idx).padStart(3, "0")}</span>
                  <div className="min-w-0"><span className="font-cinzel font-bold text-sm">{g.modelName}</span><span className="text-xs font-fell italic"> ← {g.sourceModel}</span></div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-type">{new Date(g.createdAt).toLocaleString()}</span>
                  <button onClick={() => copy(g.output, g.id)} className="p-1.5 border border-neutral-400 hover:bg-black hover:text-white transition">{copied === g.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                  <button onClick={() => del(g.id)} className="p-1.5 border border-neutral-400 hover:bg-black hover:text-white transition"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="px-5 py-4">
                <div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500">Prompt</div>
                <p className="font-fell text-lg leading-snug mt-1">“{g.prompt}”</p>
                <div className="text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-500 mt-4">Output — {g.tokens} tokens · {g.latencyMs}ms · $0.00</div>
                <div className="font-garamond text-[15px] leading-relaxed whitespace-pre-wrap mt-2 max-h-64 overflow-auto">{g.output}</div>
              </div>
            </article>
          ))}
        </div>
      )}
    </TempleShell>
  );
}
