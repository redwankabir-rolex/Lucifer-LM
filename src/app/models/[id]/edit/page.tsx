"use client";
import TempleShell from "@/components/TempleShell";
import ModelForm from "@/components/ModelForm";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditModelPage() {
  const { id } = useParams(); const router = useRouter();
  const [model, setModel] = useState<any>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { fetch(`/api/models/${id}`).then(r => r.json()).then(d => setModel(d.model)); }, [id]);
  async function submit(v: any) {
    setBusy(true);
    const r = await fetch(`/api/models/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) throw new Error(d.error || "Failed to update");
    router.push(`/models/${id}`);
  }
  if (!model) return <TempleShell><div className="text-center font-fell italic text-neutral-500 mt-20">Consulting the fungus...</div></TempleShell>;
  return (
    <TempleShell>
      <div className="max-w-3xl mx-auto">
        <div className="text-[10px] font-cinzel tracking-[0.4em] uppercase text-neutral-500">Edit · {model.name}</div>
        <h1 className="font-blackletter text-5xl mt-1">Rewrite the Script</h1>
        <p className="font-fell italic text-neutral-400 mt-2">Alter tone, structure, persona — the clone will obey the new scripture.</p>
        <div className="border hairline p-6 mt-6 bg-[#050505]"><ModelForm initial={model} onSubmit={submit} submitLabel="Save Changes" busy={busy} /></div>
      </div>
    </TempleShell>
  );
}
