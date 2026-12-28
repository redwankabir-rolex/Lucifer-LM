"use client";
import TempleShell from "@/components/TempleShell";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error || "Failed");
    router.push("/dashboard"); router.refresh();
  }
  const input = "w-full bg-[#0a0a0a] border hairline px-3 py-3 text-[#e8e6e1] placeholder:text-neutral-600";
  return (
    <TempleShell>
      <div className="max-w-md mx-auto mt-10">
        <div className="text-center"><img src="/images/lucifer-logo.png" alt="" className="w-24 h-24 object-contain mx-auto grayscale" /><h1 className="font-blackletter text-4xl mt-2">Sign In</h1><p className="font-fell italic text-neutral-400 mt-1">The seal awaits your word.</p></div>
        <form onSubmit={submit} className="border hairline p-6 mt-6 space-y-4 bg-[#050505]">
          {err && <div className="bg-white text-black px-4 py-3 text-sm font-fell">{err}</div>}
          <div><label className="block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5">Email</label><input className={input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@abyss.com" required /></div>
          <div><label className="block text-[11px] font-cinzel tracking-[0.2em] uppercase text-neutral-400 mb-1.5">Password</label><input className={input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required /></div>
          <button disabled={busy} className="w-full py-3 bg-white text-black font-cinzel text-xs tracking-[0.3em] uppercase flex items-center justify-center gap-2 disabled:opacity-50"><KeyRound className="w-4 h-4" /> {busy ? "Unsealing..." : "Break the Seal"}</button>
        </form>
        <p className="text-center text-sm text-neutral-400 mt-4 font-fell">No account? <Link href="/register" className="text-white underline underline-offset-4">Join the cult</Link></p>
      </div>
    </TempleShell>
  );
}
