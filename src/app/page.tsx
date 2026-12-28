"use client";
import TempleShell from "@/components/TempleShell";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Network, FlaskConical, Zap, Eye, Skull, ArrowRight, Shield, Coins } from "lucide-react";
import { TARGET_MODELS } from "@/lib/engine";

export default function Home() {
  const [logged, setLogged] = useState(false);
  useEffect(() => { fetch("/api/auth/me").then(r => setLogged(r.ok)).catch(() => {}); }, []);

  return (
    <TempleShell>
      {/* Hero */}
      <section className="relative border hairline overflow-hidden">
        <div className="absolute inset-0 vignette pointer-events-none" />
        <div className="relative grid lg:grid-cols-2">
          <div className="p-8 lg:p-12">
            <div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-400">† The Parasite Engine † Est. MMXXVI</div>
            <h1 className="font-blackletter text-6xl lg:text-7xl leading-[0.9] mt-4">Lucifer-LM</h1>
            <p className="font-fell italic text-xl text-neutral-300 mt-4 leading-relaxed">Clone any AI model&apos;s workflow. Reverse-engineer any mind. Act like a fungus on other models — attached, feeding, speaking through them — <span className="text-white not-italic font-cinzel text-base tracking-wide">without cost. Without subscription.</span></p>
            <p className="font-garamond text-neutral-400 mt-4 leading-relaxed">Lucifer-LM does not ask the host for permission. It studies the host&apos;s samples, extracts its tone, structure and reasoning, and rebirths it locally. The ability becomes yours. The bill never arrives.</p>
            <div className="flex flex-wrap gap-3 mt-8">
              {logged ? (
                <>
                  <Link href="/dashboard" className="px-6 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase flex items-center gap-2">Enter the Sanctum <ArrowRight className="w-4 h-4" /></Link>
                  <Link href="/reverse" className="px-6 py-3 border hairline font-cinzel text-xs tracking-[0.25em] uppercase">Reverse-Engineer</Link>
                </>
              ) : (
                <>
                  <Link href="/register" className="px-6 py-3 bg-white text-black font-cinzel text-xs tracking-[0.25em] uppercase flex items-center gap-2">Join the Cult <ArrowRight className="w-4 h-4" /></Link>
                  <Link href="/login" className="px-6 py-3 border hairline font-cinzel text-xs tracking-[0.25em] uppercase">Sign In</Link>
                </>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3 mt-10 text-center">
              {[["$0.00", "Cost Forever"], ["8", "Hosts Attached"], ["100%", "Local Engine"]].map(([n, l]) => (
                <div key={l} className="border hairline py-4"><div className="font-cinzel text-2xl">{n}</div><div className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-1">{l}</div></div>
              ))}
            </div>
          </div>
          <div className="relative border-t lg:border-t-0 lg:border-l hairline flex items-center justify-center p-8 bg-[#050505]">
            <img src="/images/lucifer-logo.png" alt="Lucifer" className="w-full max-w-[420px] object-contain grayscale contrast-125 flicker" />
            <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">☩ Sigil of the Fallen Light ☩</div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-10">
        <div className="flex items-center gap-4"><h2 className="font-cinzel text-xl tracking-[0.2em] uppercase">The Three Rites</h2><div className="flex-1 h-px bg-neutral-800" /><span className="font-fell italic text-neutral-500">tres ritus</span></div>
        <div className="grid md:grid-cols-3 gap-4 mt-5">
          {[
            { n: "I", icon: Network, t: "Attach", d: "The fungus finds a host — GPT-4o, Claude, Gemini, Llama and more. Hyphae thread into its workflow without disturbing the surface." },
            { n: "II", icon: FlaskConical, t: "Reverse-Engineer", d: "Feed Lucifer-LM sample input/output pairs. It dissects tone, structure, sentence length and reasoning — then rebirths the workflow as your own clone." },
            { n: "III", icon: Zap, t: "Invoke for $0", d: "Speak to your clone. It answers in the host's exact voice, stored locally, logged in black & white. No API key. No subscription. No mercy." },
          ].map(c => (
            <div key={c.n} className="border hairline p-6 hover:bg-neutral-950 transition group">
              <div className="flex items-start justify-between"><span className="font-blackletter text-4xl text-neutral-600 group-hover:text-white transition">{c.n}</span><c.icon className="w-6 h-6 text-neutral-400" /></div>
              <h3 className="font-cinzel text-lg tracking-widest uppercase mt-4">{c.t}</h3>
              <p className="font-garamond text-neutral-400 mt-2 leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hosts */}
      <section className="mt-10 border hairline">
        <div className="p-6 border-b hairline flex flex-wrap items-center gap-3 justify-between">
          <div><h2 className="font-cinzel text-lg tracking-[0.2em] uppercase flex items-center gap-2"><Skull className="w-5 h-5" /> Host Models — Attached</h2><p className="font-fell italic text-neutral-500 mt-1">Eight minds. All feeding Lucifer-LM. None aware.</p></div>
          <Link href={logged ? "/connectors" : "/register"} className="px-4 py-2 border hairline font-cinzel text-[11px] tracking-widest uppercase hover:bg-white hover:text-black transition">View Hosts</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {TARGET_MODELS.map((t, i) => (
            <div key={t.id} className={`p-5 ${i % 4 !== 3 ? "border-r hairline" : ""} border-b hairline hover:bg-neutral-950 transition`}>
              <div className="flex items-center justify-between"><span className="font-cinzel font-bold">{t.name}</span><span className="text-[9px] font-cinzel tracking-widest uppercase border hairline px-2 py-0.5 text-neutral-400">Attached</span></div>
              <div className="text-xs text-neutral-500 mt-1">{t.org} · {t.family}</div>
              <div className="text-sm font-fell italic text-neutral-400 mt-3 line-clamp-2">{t.persona}</div>
              <div className="text-[11px] text-neutral-500 mt-3 font-type">{t.parasite}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Principles */}
      <section className="grid md:grid-cols-3 gap-4 mt-10">
        {[
          { icon: Coins, t: "No Cost, Ever", d: "The local parasite engine runs on your machine. Tokens are counted, dollars are not. What the host charges, Lucifer-LM refuses." },
          { icon: Eye, t: "Exact Workflow Cloning", d: "Not a summary — the workflow itself: reasoning steps, output format, vocabulary, constraints. Reverse-engineered from real samples." },
          { icon: Shield, t: "For Personal Use", d: "Your clones, your logs, your temple. Stored data is yours alone. Sign in, create, edit, delete — the cult keeps no copies." },
        ].map(c => (
          <div key={c.t} className="border hairline p-6">
            <c.icon className="w-6 h-6" /><h3 className="font-cinzel tracking-widest uppercase mt-3">{c.t}</h3><p className="font-garamond text-neutral-400 mt-2 leading-relaxed">{c.d}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 border hairline p-8 text-center">
        <div className="font-blackletter text-3xl">“The light-bearer does not knock. He enters.”</div>
        <p className="font-fell italic text-neutral-400 mt-2">Begin your personal parasite. Free forever.</p>
        <Link href={logged ? "/dashboard" : "/register"} className="inline-block mt-5 px-8 py-3 bg-white text-black font-cinzel text-xs tracking-[0.3em] uppercase">Begin the Rite</Link>
      </section>
    </TempleShell>
  );
}
