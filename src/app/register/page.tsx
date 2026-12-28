"use client";
import TempleShell from "@/components/TempleShell";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Flame } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error || "Failed");
    router.push("/dashboard"); router.refresh();
  }
  const input = "w-full bg-[#0a0a0a] border hairline px-3 py-3 text-[#e8e6e1] placeholder:text-neutral-600";
  return (
    <TempleShell>
      <div className="max-w-md mx-auto mt-10">
        <div className="text-center"><img src="/images/lucifer-logo.png" alt="" className="w-24 h-24 object-contain mx-auto grayscale" /><h1 className="font-blackletter text-4xl mt-2">Join the Cult</h1><p className="font-fell italic text-neutral-400 mt-1">Three starter clones will be bound to your soul.</p></div>
        <form onSubmit={submit} className="border hairline p-6 mt-6 space-y-4 bg-[#050505]">
          {err && <div className="bg-white text-black px-4 py-3 text-sm font-fell">{err}</div>}
          <div><label className="block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5">Name</label><input className={input} value={name} onChange={e => setName(e.target.value)} placeholder="Your name, acolyte" required /></div>
          <div><label className="block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5">Email</label><input className={input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@abyss.com" required /></div>
          <div><label className="block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5">Password</label><input className={input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 4 characters" required /></div>
          <button disabled={busy} className="w-full py-3 bg-white text-black font-cinzel text-xs tracking-[0.3em] uppercase flex items-center justify-center gap-2 disabled:opacity-50"><Flame className="w-4 h-4" /> {busy ? "Binding..." : "Take the Oath"}</button>
          <p className="text-[11px] text-neutral-500 font-fell italic text-center">For personal use. No cost. No subscription. Ever.</p>
        </form>
        <p className="text-center text-sm text-neutral-400 mt-4 font-fell">Already bound? <Link href="/login" className="text-white underline underline-offset-4">Sign in</Link></p>
      </div>
    </TempleShell>
  );
}
