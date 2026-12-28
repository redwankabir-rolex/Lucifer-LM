"use client";
import TempleShell from "@/components/TempleShell";
import ModelForm from "@/components/ModelForm";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewModelPage() {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  const sourceParam = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("source") : null;
  async function submit(v: any) {
    setBusy(true);
    const r = await fetch("/api/models", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) throw new Error(d.error || "Failed to create");
    router.push(`/models/${d.model.id}`);
  }
  return (
    <TempleShell>
      <div className="max-w-3xl mx-auto">
        <div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">Create · New Clone</div>
        <h1 className="font-blackletter text-5xl mt-1">Bind a Clone</h1>
        <p className="font-fell italic text-neutral-400 mt-2">Choose a host, name the rebirth, and Lucifer-LM will graft its workflow onto your will.</p>
        <div className="border hairline p-6 mt-6 bg-[#050505]"><ModelForm initial={sourceParam ? { sourceModel: sourceParam } : undefined} onSubmit={submit} submitLabel="Bind the Clone" busy={busy} /></div>
        <p className="text-center text-sm text-neutral-500 font-fell italic mt-4">Prefer dissection? <a href="/reverse" className="text-white underline underline-offset-4">Reverse-engineer from samples instead →</a></p>
      </div>
    </TempleShell>
  );
}
