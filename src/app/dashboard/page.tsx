"use client";
import TempleShell from "@/components/TempleShell";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Layers, Zap, Coins, FlaskConical, ArrowRight, ScrollText } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    fetch("/api/auth/me").then(r => r.ok ? r.json() : null).then(d => d?.user && setUser(d.user));
    fetch("/api/stats").then(r => r.ok ? r.json() : null).then(setData);
  }, []);
  const s = data?.stats || { models: 0, generations: 0, tokens: 0, saved: "0.00" };
  return (
    <TempleShell userName={user?.name} userEmail={user?.email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">Sanctvm · Dashboard</div><h1 className="font-blackletter text-5xl mt-1">The Sanctum</h1><p className="font-fell italic text-neutral-400 mt-1">{user ? `Welcome back, ${user.name}. The fungus has fed well.` : "The fungus has fed well."}</p></div>
        <div className="flex gap-2"><Link href="/reverse" className="px-4 py-2.5 bg-white text-black font-cinzel text-[11px] tracking-widest uppercase flex items-center gap-2"><FlaskConical className="w-4 h-4" /> Reverse-Engineer</Link><Link href="/models/new" className="px-4 py-2.5 border hairline font-cinzel text-[11px] tracking-widest uppercase">+ New Clone</Link></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {[
          { icon: Layers, n: s.models, l: "Cloned Models", sub: "bound to you" },
          { icon: Zap, n: s.generations, l: "Invocations", sub: "in the black log" },
          { icon: ScrollText, n: s.tokens.toLocaleString(), l: "Tokens Siphoned", sub: "from hosts, free" },
          { icon: Coins, n: `$${s.saved}`, l: "Saved vs Hosts", sub: "you paid $0.00" },
        ].map(c => (
          <div key={c.l} className="border hairline p-5"><c.icon className="w-5 h-5 text-neutral-400" /><div className="font-cinzel text-3xl mt-3">{c.n}</div><div className="text-[10px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mt-1">{c.l}</div><div className="text-xs font-fell italic text-neutral-500">{c.sub}</div></div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <section className="border hairline">
          <div className="p-5 border-b hairline flex items-center justify-between"><h2 className="font-cinzel tracking-[0.2em] uppercase text-sm">Your Clones</h2><Link href="/models" className="text-xs font-cinzel tracking-widest uppercase underline underline-offset-4">All →</Link></div>
          <div className="divide-y divide-neutral-900">
            {(data?.models || []).map((m: any) => (
              <Link key={m.id} href={`/models/${m.id}`} className="flex items-center gap-4 p-4 hover:bg-neutral-950 transition">
                <img src="/images/lucifer-logo.png" alt="" className="w-10 h-10 object-contain grayscale shrink-0" />
                <div className="flex-1 min-w-0"><div className="font-cinzel truncate">{m.name}</div><div className="text-xs text-neutral-500 truncate">← {m.sourceModel} · {m.tone}</div></div>
                <span className="text-[9px] font-cinzel tracking-widest uppercase border hairline px-2 py-1">{m.status}</span>
              </Link>
            ))}
            {data && data.models.length === 0 && <div className="p-6 text-center font-fell italic text-neutral-500">No clones yet. <Link href="/models/new" className="text-white underline">Create one.</Link></div>}
          </div>
        </section>

        <section className="border hairline">
          <div className="p-5 border-b hairline flex items-center justify-between"><h2 className="font-cinzel tracking-[0.2em] uppercase text-sm">Recent Invocations</h2><Link href="/logs" className="text-xs font-cinzel tracking-widest uppercase underline underline-offset-4">Black Log →</Link></div>
          <div className="divide-y divide-neutral-900">
            {(data?.recent || []).map((g: any) => (
              <div key={g.id} className="p-4"><div className="flex justify-between gap-3"><span className="font-cinzel text-sm truncate">{g.modelName}</span><span className="text-[11px] text-neutral-500 shrink-0 font-type">{new Date(g.createdAt).toLocaleString()}</span></div><p className="text-sm font-fell text-neutral-400 truncate mt-1">“{g.prompt}”</p><div className="text-[11px] text-neutral-500 mt-1">{g.tokens} tokens · {g.latencyMs}ms · $0.00</div></div>
            ))}
            {data && data.recent.length === 0 && <div className="p-6 text-center font-fell italic text-neutral-500">The log is empty. Invoke a clone to write in it.</div>}
          </div>
        </section>
      </div>

      <section className="border hairline mt-8 p-6 flex flex-wrap items-center gap-4 justify-between">
        <div><h3 className="font-cinzel tracking-widest uppercase">Ready to clone a new mind?</h3><p className="font-fell italic text-neutral-400 mt-1">Feed samples. Extract the workflow. Own the ability.</p></div>
        <Link href="/reverse" className="px-6 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase flex items-center gap-2">Begin <ArrowRight className="w-4 h-4" /></Link>
      </section>
    </TempleShell>
  );
}
