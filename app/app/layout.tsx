"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import "./app.css";
import { Icon, type IconName } from "@/components/icon";
import { update, useMode, useWorkspace } from "@/lib/store";
import { useActive, useHydrated } from "@/lib/use";
import { Toaster } from "@/components/ui";

const nav: { href: string; label: string; icon: IconName; mobile: boolean }[] = [
  { href: "/app", label: "Panou", icon: "panou", mobile: true },
  { href: "/app/facturi", label: "Facturi", icon: "facturi", mobile: true },
  { href: "/app/clienti", label: "Clienți", icon: "clienti", mobile: true },
  { href: "/app/remindere", label: "Remindere", icon: "remindere", mobile: true },
  { href: "/app/import", label: "Import", icon: "import", mobile: false },
  { href: "/app/contabil", label: "Contabil", icon: "contabil", mobile: false },
  { href: "/app/setari", label: "Setări", icon: "setari", mobile: true },
];

function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const mode = useMode();
  const { ws, firm, due } = useActive();
  const isActive = (href: string) => (href === "/app" ? path === "/app" : path.startsWith(href));

  return (
    <div className="shell">
      <aside className="rail no-print" aria-label="Navigare">
        <Link href="/" className="wordmark"><span className="mark" aria-hidden="true" />incasio</Link>
        <nav className="rail-nav">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rail-link" aria-current={isActive(n.href) ? "page" : undefined}>
              <Icon name={n.icon} /> {n.label}
              {n.href === "/app/remindere" && due.length > 0 && <span className="badge" aria-label={`${due.length} de trimis`}>{due.length}</span>}
            </Link>
          ))}
        </nav>
        {mode === "demo" && <p className="demo-note">Mod demo: date fictive, salvate doar în acest browser.</p>}
      </aside>

      <div className="main">
        <header className="appbar no-print">
          <Link href="/" className="wordmark"><span className="mark" aria-hidden="true" />incasio</Link>
          {ws.firms.length > 1 ? (
            <label className="firm-switch">
              <span className="sr-only">Firma activă</span>
              <select className="select" value={firm.id} onChange={(e) => update((w) => void (w.activeFirmId = e.target.value))}>
                {ws.firms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
          ) : (
            <span className="firm-name">{firm.name}</span>
          )}
          {mode === "demo" && <span className="tag tag-quiet demo-tag">Demo</span>}
        </header>
        <main className="content">{children}</main>
        <Toaster />
      </div>

      <nav className="tabbar no-print" aria-label="Navigare">
        {nav.filter((n) => n.mobile).map((n) => (
          <Link key={n.href} href={n.href} className="tab" aria-current={isActive(n.href) ? "page" : undefined}>
            <span className="tab-ico"><Icon name={n.icon} />{n.href === "/app/remindere" && due.length > 0 && <span className="badge">{due.length}</span>}</span>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const ws = useWorkspace();
  const router = useRouter();
  useEffect(() => {
    if (hydrated && !ws) router.replace("/intra");
  }, [hydrated, ws, router]);
  if (!ws) return <div className="boot" aria-busy="true"><span className="wordmark"><span className="mark" aria-hidden="true" />incasio</span></div>;
  return <Shell>{children}</Shell>;
}
