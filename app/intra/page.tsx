"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "../landing.css";
import "./intra.css";
import { Icon } from "@/components/icon";
import { startCloud, startDemo, startLocal, update, useMode } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@/lib/use";
import { Logo } from "@/components/logo";

export default function Intra() {
  const router = useRouter();
  const mode = useMode();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const asAccountant = useQuery("rol") === "contabil";
  const go = () => {
    if (asAccountant) update((ws) => void (ws.role = "contabil"));
    router.push(asAccountant ? "/app/contabil" : "/app");
  };

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("demo") === "1") {
      startDemo();
      router.replace("/app");
      return;
    }
    if (!supabase) return;
    // Magic-link return: session lands in the URL, then we load the cloud workspace.
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        await startCloud();
        router.replace("/app");
      }
    });
  }, [router]);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Adresa de e-mail nu pare corectă.");
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/intra` } });
    setBusy(false);
    if (error) setErr("Nu am putut trimite linkul. Încearcă din nou peste un minut.");
    else setSent(true);
  }

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-in">
          <Link href="/" aria-label="Incasio, acasă" className="logo-link"><Logo /></Link>
          <Link href="/" className="btn btn-quiet btn-sm"><Icon name="inapoi" size={18} /> Înapoi</Link>
        </div>
      </header>
      <main className="intra wrap">
        <div className="intra-card card">
          <h1 className="intra-title">{asAccountant ? "Panoul de contabil" : "Hai să începem"}</h1>
          <p className="muted" style={{ marginBottom: 8 }}>Alege cum vrei să încerci Incasio. Poți schimba oricând.</p>

          {mode && (
            <button className="choice choice-main" onClick={go}>
              <span><b>Continuă de unde ai rămas</b><small>{mode === "demo" ? "Demo-ul tău e salvat pe acest dispozitiv." : "Datele tale sunt salvate."}</small></span>
              <Icon name="sageata" />
            </button>
          )}

          <button className={`choice ${mode ? "" : "choice-main"}`} onClick={() => { startDemo(); go(); }}>
            <span><b>Încearcă demo-ul</b><small>O firmă fictivă cu clienți și facturi restante. Nimic nu pleacă nicăieri.</small></span>
            <Icon name="sageata" />
          </button>

          <button className="choice" onClick={() => { startLocal(); router.push("/app/setari?nou=1"); }}>
            <span><b>Începe cu firma ta</b><small>Fără cont. Datele rămân în acest browser.</small></span>
            <Icon name="sageata" />
          </button>

          {supabase ? (
            sent ? (
              <p className="sent" role="status"><b>Verifică e-mailul.</b> Ți-am trimis un link de intrare la {email}.</p>
            ) : (
              <form className="cloud" onSubmit={sendLink} noValidate>
                <label className="field">
                  <span>Sau intră cu contul tău (datele se salvează în cloud)</span>
                  <input className="input" type="email" inputMode="email" autoComplete="email" placeholder="nume@firma.ro"
                    value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} aria-describedby={err ? "mail-err" : undefined} />
                </label>
                {err && <p id="mail-err" className="error">{err}</p>}
                <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "Se trimite…" : "Trimite-mi linkul de intrare"}</button>
              </form>
            )
          ) : (
            <p className="note">Conturile cu salvare în cloud se activează în curând.</p>
          )}
        </div>
      </main>
    </>
  );
}
