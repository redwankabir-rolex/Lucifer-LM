"use client";
import TempleShell from "@/components/TempleShell";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Zap } from "lucide-react";

export default function ModelsPage() {
  const [models, setModels] = useState<any[]>([]); const [q, setQ] = useState(""); const [loading, setLoading] = useState(true);
  async function load() { const r = await fetch("/api/models"); const d = await r.json(); setModels(d.models || []); setLoading(false); }
  useEffect(() => { load(); }, []);
  async function del(id: string, name: string) { if (!confirm(`Sever the clone "${name}"? Its generations will also be burned.`)) return; await fetch(`/api/models/${id}`, { method: "DELETE" }); load(); }
  const filtered = models.filter(m => (m.name + m.sourceModel + m.tone).toLowerCase().includes(q.toLowerCase()));
  return (
    <TempleShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">Clones · Create · Edit · Delete</div><h1 className="font-blackletter text-5xl mt-1">Cloned Models</h1><p className="font-fell italic text-neutral-400 mt-1">Each clone is a host&apos;s workflow, reborn and bound to you.</p></div>
        <Link href="/models/new" className="px-5 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase flex items-center gap-2"><Plus className="w-4 h-4" /> New Clone</Link>
      </div>
      <div className="relative mt-6 max-w-md"><Search className="w-4 h-4 absolute left-3 top-3.5 text-neutral-500" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search clones, hosts, tones..." className="w-full bg-[#0a0a0a] border hairline pl-10 pr-3 py-3 placeholder:text-neutral-600" /></div>
      {loading ? <div className="mt-10 text-center font-fell italic text-neutral-500">Consulting the fungus...</div> : filtered.length === 0 ? (
        <div className="border hairline mt-8 p-12 text-center"><img src="/images/lucifer-logo.png" alt="" className="w-20 h-20 object-contain mx-auto grayscale opacity-60" /><p className="font-fell italic text-neutral-400 mt-3">No clones found. The void awaits a mind to steal.</p><Link href="/models/new" className="inline-block mt-4 px-6 py-3 bg-white text-black font-cinzel text-xs tracking-widest uppercase">Create a Clone</Link></div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
          {filtered.map(m => (
            <article key={m.id} className="border hairline flex flex-col hover:bg-neutral-950 transition">
              <div className="p-5 flex-1">
                <div className="flex items-start gap-3"><img src="/images/lucifer-logo.png" alt="" className="w-12 h-12 object-contain grayscale shrink-0" /><div className="min-w-0"><h3 className="font-cinzel leading-tight">{m.name}</h3><div className="text-xs text-neutral-500 mt-1">← Host: <span className="text-neutral-300">{m.sourceModel}</span></div></div></div>
                <p className="font-garamond text-neutral-400 mt-3 line-clamp-3 leading-relaxed">{m.description || m.persona || "A bound workflow, awaiting invocation."}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="text-[10px] font-cinzel tracking-widest uppercase border hairline px-2 py-1">{m.tone}</span>
                  <span className="text-[10px] font-cinzel tracking-widest uppercase border hairline px-2 py-1">{m.structure}</span>
                  <span className="text-[10px] font-cinzel tracking-widest uppercase border hairline px-2 py-1">{m.status}</span>
                </div>
                <div className="text-[11px] text-neutral-500 mt-3 font-type">temp {m.temperature} · max {m.maxTokens} · {new Date(m.createdAt).toLocaleDateString()}</div>
              </div>
              <div className="border-t hairline grid grid-cols-3 text-center text-[11px] font-cinzel tracking-widest uppercase">
                <Link href={`/models/${m.id}`} className="py-3 flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><Zap className="w-3.5 h-3.5" /> Invoke</Link>
                <Link href={`/models/${m.id}/edit`} className="py-3 border-x hairline flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><Pencil className="w-3.5 h-3.5" /> Edit</Link>
                <button onClick={() => del(m.id, m.name)} className="py-3 flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </TempleShell>
  );
}
