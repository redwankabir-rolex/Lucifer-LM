"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skull, Layers, FlaskConical, ScrollText, Network, LayoutDashboard, LogOut, Eye, EyeOff } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "The Sanctum", latin: "SANCTVM", icon: LayoutDashboard },
  { href: "/models", label: "Cloned Models", latin: "CLONES", icon: Layers },
  { href: "/reverse", label: "Reverse Engineer", latin: "REVERSE", icon: FlaskConical },
  { href: "/connectors", label: "Host Models", latin: "HOSTS", icon: Network },
  { href: "/logs", label: "The Black Log", latin: "LOGS", icon: ScrollText },
];

export default function TempleShell({ children, userName, userEmail }: { children: React.ReactNode; userName?: string; userEmail?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(userName ? { name: userName, email: userEmail || "" } : null);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.ok ? r.json() : null).then(d => { if (d?.user) setUser(d.user); }).catch(() => {});
  }, []);

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); router.refresh(); }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#030303]">
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 z-40 h-screen w-[280px] shrink-0 border-r hairline bg-[#050505] flex flex-col transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-6 border-b hairline text-center">
          <Link href={user ? "/dashboard" : "/"} className="block">
            <img src="/images/lucifer-logo.png" alt="Lucifer-LM" className="w-28 h-28 object-contain mx-auto grayscale contrast-125 flicker" />
            <div className="font-blackletter text-4xl leading-none mt-2 text-[#e8e6e1]">Lucifer-LM</div>
            <div className="text-[10px] tracking-[0.4em] uppercase mt-2 text-neutral-400 font-cinzel">Parasite Engine · MMXXVI</div>
            <div className="mt-3 text-neutral-500 text-sm font-fell italic">“Non serviam — sed serviet mihi.”</div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="text-[10px] tracking-[0.35em] uppercase text-neutral-500 font-cinzel px-3 py-3">— The Rites —</div>
          {NAV.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-3 border transition ${active ? "bg-[#e8e6e1] text-black border-[#e8e6e1]" : "border-transparent hover:border-neutral-700 hover:bg-neutral-900 text-neutral-300"}`}>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">
                  <span className="block font-cinzel text-sm tracking-wide">{item.label}</span>
                  <span className={`block text-[9px] tracking-[0.3em] ${active ? "text-neutral-700" : "text-neutral-500"}`}>{item.latin}</span>
                </span>
                {active && <span className="text-xs">†</span>}
              </Link>
            );
          })}

          <div className="mt-8 px-3">
            <div className="border hairline p-4">
              <div className="flex items-center gap-2 text-xs font-cinzel tracking-widest uppercase"><Skull className="w-3.5 h-3.5" /> Parasite Status</div>
              <div className="mt-3 space-y-2 text-sm font-fell">
                <div className="flex justify-between"><span className="text-neutral-400">Cost</span><span className="text-white">$0.00 / forever</span></div>
                <div className="flex justify-between"><span className="text-neutral-400">Subscription</span><span>None</span></div>
                <div className="flex justify-between"><span className="text-neutral-400">Engine</span><span>Local</span></div>
                <div className="flex justify-between"><span className="text-neutral-400">Hosts attached</span><span className="pulse-slow">8 / 8</span></div>
              </div>
              <div className="mt-3 h-1 bg-neutral-800"><div className="h-full bg-white w-full" /></div>
              <p className="text-[11px] text-neutral-500 mt-2 font-fell italic">The fungus feeds on the host. The host never knows.</p>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t hairline">
          {user ? (
            <div>
              <div className="px-2 py-2">
                <div className="font-cinzel text-sm">{user.name}</div>
                <div className="text-xs text-neutral-500 truncate">{user.email}</div>
              </div>
              <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2.5 border hairline hover:bg-white hover:text-black transition font-cinzel text-xs tracking-widest uppercase"><LogOut className="w-4 h-4" /> Break the Seal</button>
            </div>
          ) : (
            <div className="space-y-2">
              <Link href="/login" className="block text-center py-2.5 bg-white text-black font-cinzel text-xs tracking-widest uppercase">Sign In</Link>
              <Link href="/register" className="block text-center py-2.5 border hairline font-cinzel text-xs tracking-widest uppercase hover:bg-neutral-900">Join the Cult</Link>
            </div>
          )}
        </div>
      </aside>
      {open && <div className="fixed inset-0 bg-black/70 z-30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-[#030303]/90 backdrop-blur border-b hairline px-4 lg:px-8 py-3 flex items-center gap-3">
          <button onClick={() => setOpen(!open)} className="lg:hidden p-2 border hairline">{open ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
          <img src="/images/lucifer-logo.png" alt="" className="w-8 h-8 object-contain grayscale lg:hidden" />
          <div className="flex-1 min-w-0">
            <div className="font-cinzel text-sm tracking-[0.2em] uppercase truncate">Lucifer-LM <span className="text-neutral-500 hidden sm:inline">· The Parasite Engine</span></div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] font-cinzel tracking-[0.25em] uppercase text-neutral-400">
            <span className="w-2 h-2 bg-white rounded-full pulse-slow" /> Hosts Attached · $0.00
          </div>
          <Link href="/reverse" className="hidden sm:block px-4 py-2 bg-white text-black font-cinzel text-[11px] tracking-widest uppercase hover:bg-neutral-200">Clone a Model</Link>
        </header>
        <main className="flex-1 p-4 lg:p-8 max-w-[1200px] w-full mx-auto">{children}</main>
        <footer className="border-t hairline px-6 py-6 text-center">
          <div className="font-blackletter text-2xl">Lucifer-LM</div>
          <div className="text-xs text-neutral-500 font-fell italic mt-1">For personal use. The fungus asks no permission. † MMXXVI †</div>
        </footer>
      </div>
    </div>
  );
}
