"use client";
import TempleShell from "@/components/TempleShell";
import { TARGET_MODELS } from "@/lib/engine";
import Link from "next/link";
import { Network, FlaskConical, Plus } from "lucide-react";

export default function ConnectorsPage() {
  return (
    <TempleShell>
      <div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">Hosts · The Fungus Network</div>
      <h1 className="font-blackletter text-5xl mt-1">Host Models</h1>
      <p className="font-fell italic text-neutral-400 mt-2 max-w-2xl">Eight great minds, all attached. Lucifer-LM feeds on their workflows — their tone, structure and reasoning — and serves their abilities to you for $0.00. Choose a host to clone it, or dissect it from samples.</p>

      <div className="grid md:grid-cols-2 gap-4 mt-8">
        {TARGET_MODELS.map(t => (
          <article key={t.id} className="border hairline bg-[#050505] flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="font-cinzel text-xl">{t.name}</h3><div className="text-xs text-neutral-500 mt-1">{t.org} · {t.family} · latency {t.latency}</div></div>
                <span className="text-[9px] font-cinzel tracking-widest uppercase bg-white text-black px-2 py-1 shrink-0">Attached</span>
              </div>
              <p className="font-fell italic text-neutral-300 mt-4 leading-relaxed">{t.persona}</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between border-b hairline pb-2"><span className="text-neutral-500">Tone</span><span className="font-fell">{t.tone}</span></div>
                <div className="flex justify-between border-b hairline pb-2"><span className="text-neutral-500">Structure</span><span className="font-fell">{t.structure}</span></div>
                <div className="flex justify-between border-b hairline pb-2"><span className="text-neutral-500">Strengths</span><span className="font-fell text-right">{t.strengths.join(" · ")}</span></div>
                <div className="flex justify-between"><span className="text-neutral-500">Parasite</span><span className="font-type text-xs text-right">{t.parasite}</span></div>
              </div>
            </div>
            <div className="border-t hairline grid grid-cols-2 text-center text-[11px] font-cinzel tracking-widest uppercase">
              <Link href={`/models/new?source=${encodeURIComponent(t.name)}`} className="py-3 flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><Plus className="w-3.5 h-3.5" /> Clone It</Link>
              <Link href="/reverse" className="py-3 border-l hairline flex items-center justify-center gap-1.5 hover:bg-white hover:text-black transition"><FlaskConical className="w-3.5 h-3.5" /> Dissect</Link>
            </div>
          </article>
        ))}
      </div>

      <section className="border hairline mt-8 p-6 flex flex-wrap items-center gap-4 justify-between">
        <div className="flex items-center gap-3"><Network className="w-8 h-8 text-neutral-400" /><div><h3 className="font-cinzel tracking-widest uppercase">The network grows</h3><p className="font-fell italic text-neutral-400">Every clone you bind strengthens the fungus. Every invocation is logged.</p></div></div>
        <Link href="/models" className="px-6 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase">See Your Clones</Link>
      </section>
    </TempleShell>
  );
}
