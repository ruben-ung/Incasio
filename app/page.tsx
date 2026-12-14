import Link from "next/link";
import "./landing.css";
import { LandingMotion } from "@/components/landing-motion";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icon";
import { StepsTimeline, type TimelineStep } from "@/components/steps-timeline";

const heroSteps: TimelineStep[] = [
  { channel: "email", label: "E-mail", when: "−3 zile", state: "sent" },
  { channel: "email", label: "E-mail", when: "3 zile", state: "sent" },
  { channel: "sms", label: "SMS", when: "10 zile", state: "sent" },
  { channel: "whatsapp", label: "WhatsApp", when: "20 zile", state: "next", note: "Programat" },
  { channel: "email", label: "Somație", when: "30 zile", state: "todo" },
];

const features = [
  ["Import din e-Factura", "XML sau arhiva ZIP din SPV, ori un CSV din programul tău de facturare."],
  ["Date de la ANAF după CUI", "Scrii CUI-ul clientului, restul se completează singur."],
  ["Facturare simplă", "Facturi cu TVA 21%, 11% sau 0%, ciorne, duplicare, PDF."],
  ["Plăți parțiale", "Reminderele cer doar restul. La plata integrală se opresc."],
  ["Somație cu dobândă", "Somația de plată tipăribilă, cu dobânda legală penalizatoare calculată."],
  ["Extras de cont", "Toate facturile neplătite ale unui client, într-un PDF."],
  ["Panou pentru contabili", "Toate firmele tale, ordonate după cât au de recuperat."],
  ["Merge pe telefon", "Se instalează pe ecranul principal, ca o aplicație."],
];

const faq = [
  ["Trebuie să renunț la programul meu de facturare?", "Nu. Încarci XML-urile din e-Factura, indiferent cu ce program le emiți (SmartBill, Oblio, FGO sau altul), ori scrii facturi simple direct în Incasio. Conectarea directă la SPV-ul ANAF e în lucru."],
  ["Clienții mei vor ști că scrie un program?", "Mesajele pleacă în numele firmei tale, de pe e-mailul și telefonul tău, cu textele tale. Vezi fiecare mesaj înainte să-l trimiți."],
  ["Ce se întâmplă când clientul plătește?", "Înregistrezi plata cu un tap, integral sau parțial, și reminderele pentru factura aceea se opresc imediat."],
  ["Pot trimite o somație de plată?", "Da. Ultima treaptă e o somație, pe care o poți și tipări sau salva ca PDF, cu dobânda legală penalizatoare calculată."],
  ["Unde sunt ținute datele?", "În modul demo, doar în browserul tău. Cu cont, într-o bază de date în care fiecare firmă își vede numai datele ei."],
];

export default function Home() {
  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-in">
          <Link href="/" aria-label="Incasio, acasă" className="logo-link"><Logo /></Link>
          <nav aria-label="Principal">
            <a href="#cum" className="navlink">Cum funcționează</a>
            <a href="#preturi" className="navlink">Prețuri</a>
            <a href="#intrebari" className="navlink">Întrebări</a>
            <Link href="/intra" className="btn btn-sm">Intră</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero wrap" aria-labelledby="hero-t">
          <div className="hero-card card" aria-label="Exemplu: o factură restantă și treptele ei de reminder (date fictive)">
            <div className="hc-head"><span>Factură restantă</span><span>În întârziere · 14 zile</span></div>
            <div className="hc-inv">
              <span className="hc-name">AN-0241 · Termocom Instal SRL</span>
              <span className="hc-amount"><b>12.480 lei</b><span className="tag tag-late">Depășită de 14 zile</span></span>
            </div>
            <StepsTimeline steps={heroSteps} className="hero-tl" />
            <p className="hc-foot"><Icon name="check" size={16} /> Reminderele se opresc automat când clientul plătește.</p>
          </div>

          <div className="hero-copy">
            <h1 id="hero-t" className="hero-title">Facturile tale, plătite la timp.</h1>
            <p className="hero-sub">Reminderele pleacă la timp și se opresc când clientul plătește.</p>
            <div className="hero-actions">
              <Link href="/intra" className="btn btn-primary btn-lg hero-cta">Pornește gratuit <Icon name="sageata" size={18} /></Link>
              <a href="#cum" className="link">Vezi cum funcționează <Icon name="sageata" size={16} /></a>
            </div>
            <p className="hero-fine">Fără card de credit. Demo pe loc, fără cont.</p>
          </div>
        </section>

        <section id="cum" className="sec wrap" aria-labelledby="cum-t">
          <div className="sec-head" data-reveal>
            <h2 id="cum-t" className="h2">Cum funcționează</h2>
            <p>Aproape o factură din trei între firme se plătește târziu sau deloc. Cel mai des, pentru că nimeni nu le amintește la timp. <cite>Sursa: EOS, European Payment Practices.</cite></p>
          </div>
          <div className="how-wrap">
          <span className="how-rail" aria-hidden="true"><span className="how-rail-fill" /></span>
          <ol className="how">
            <li data-reveal><span className="how-n">1</span><div><h3 className="h3">Aduci facturile</h3><p>Încarci XML-urile din e-Factura sau un CSV, ori scrii factura direct în Incasio.</p></div></li>
            <li data-reveal><span className="how-n">2</span><div><h3 className="h3">Alegi treptele</h3><p>Cinci trepte gata scrise, de la „vă reamintim” la somație. Schimbi zilele, canalul și textul.</p></div></li>
            <li data-reveal><span className="how-n">3</span><div><h3 className="h3">Trimiți cu un tap</h3><p>În fiecare zi vezi ce reminder e de trimis. Mesajul vine completat cu suma, scadența și IBAN-ul.</p></div></li>
            <li data-reveal><span className="how-n">4</span><div><h3 className="h3">Plata oprește tot</h3><p>Marchezi factura plătită și reminderele ei se opresc. În panou vezi cât mai ai de încasat.</p></div></li>
          </ol>
          </div>
        </section>

        <section className="sec sec-alt" aria-labelledby="msg-t">
          <div className="wrap msg-grid">
            <div className="sec-head" data-reveal>
              <h2 id="msg-t" className="h2">Politicos la început. Ferm când trebuie.</h2>
              <p>Mesajele pleacă în numele firmei tale. Tonul crește treptat, ca să nu strici relația cu un client bun.</p>
            </div>
            <div className="msgs" aria-label="Exemple de mesaje, date fictive">
              <article className="msg card">
                <div className="msg-top"><span><Icon name="email" size={18} /> E-mail</span><span className="tag">Ziua 3</span></div>
                <p className="msg-from">Atelier Nord SRL</p>
                <p className="msg-subj">Factura AN-0241 a depășit scadența</p>
                <p className="msg-text">Bună ziua, dl. Pop! Factura AN-0241 (12.480,00 lei) a ajuns la scadență și nu am primit încă plata. Poate s-a pierdut printre e-mailuri: o găsiți atașată.</p>
              </article>
              <article className="msg card">
                <div className="msg-top"><span><Icon name="sms" size={18} /> SMS</span><span className="tag">Ziua 10</span></div>
                <p className="bubble">Atelier Nord SRL: factura AN-0241 de 12.480,00 lei este restantă de 10 zile. Vă rugăm să efectuați plata. Mulțumim!</p>
              </article>
              <article className="msg card">
                <div className="msg-top"><span><Icon name="whatsapp" size={18} /> WhatsApp</span><span className="tag">Ziua 20</span></div>
                <p className="bubble bubble-wa">Bună ziua, dl. Pop. Factura AN-0241 (12.480,00 lei) este restantă de 20 de zile. Ne puteți spune când efectuați plata?</p>
              </article>
            </div>
          </div>
        </section>

        <section className="sec wrap" aria-labelledby="feat-t">
          <div className="sec-head" data-reveal><h2 id="feat-t" className="h2">Tot ce-ți trebuie ca să încasezi</h2></div>
          <ul className="features" data-reveal>
            {features.map(([t, d]) => (
              <li key={t}><Icon name="check" size={20} /><div><b>{t}</b><p>{d}</p></div></li>
            ))}
          </ul>
        </section>

        <section className="sec sec-alt" aria-labelledby="acct-t">
          <div className="wrap acct">
            <div className="sec-head" data-reveal>
              <h2 id="acct-t" className="h2">Ești contabil? Vezi toate firmele într-un singur loc.</h2>
              <p>Panoul de contabil e gratuit. Vezi la care dintre clienții tăi s-au blocat banii. Pentru fiecare firmă adusă primești un comision din abonament.</p>
              <div><Link href="/intra?rol=contabil" className="btn">Deschide panoul de contabil <Icon name="sageata" size={18} /></Link></div>
            </div>
            <div className="card acct-table" data-reveal aria-label="Exemplu de panou de contabil, date fictive">
              <div className="at-head"><span>Firmă</span><span>Restanțe</span></div>
              <div className="at-row"><span><b>Atelier Nord SRL</b><small>7 facturi · cea mai veche de 90 de zile</small></span><span className="at-r"><b data-count="43481">43.481 lei</b><span className="tag tag-bad">Somație</span></span></div>
              <div className="at-row"><span><b>Verde Logistic SRL</b><small>2 facturi restante</small></span><span className="at-r"><b data-count="14701">14.701 lei</b><span className="tag tag-late">În trepte</span></span></div>
              <div className="at-row"><span><b>Brutăria Someș SRL</b><small>Toate plătite</small></span><span className="at-r"><b>0 lei</b><span className="tag tag-paid">La zi</span></span></div>
            </div>
          </div>
        </section>

        <section id="preturi" className="sec wrap" aria-labelledby="pret-t">
          <div className="sec-head" data-reveal>
            <h2 id="pret-t" className="h2">Prețuri simple</h2>
            <p>Încerci gratuit, fără card. Plătești după câte facturi urmărești.</p>
          </div>
          <div className="plans">
            <div className="plan card"><h3 className="h3">Mic</h3><p className="price"><b>49</b> lei/lună</p><p className="muted">Până la 50 de facturi pe lună.</p><ul><li>Toate treptele și canalele</li><li>Import e-Factura</li><li>Somații și extrase</li></ul><Link href="/intra" className="btn btn-block">Începe gratuit</Link></div>
            <div className="plan card plan-hot"><span className="tag tag-info plan-badge">Recomandat</span><h3 className="h3">Firmă</h3><p className="price"><b>99</b> lei/lună</p><p className="muted">Până la 300 de facturi pe lună.</p><ul><li>Tot din Mic</li><li>Export CSV pentru contabil</li><li>Backup oricând</li></ul><Link href="/intra" className="btn btn-primary btn-block">Începe gratuit</Link></div>
            <div className="plan card"><h3 className="h3">Mare</h3><p className="price"><b>149</b> lei/lună</p><p className="muted">Facturi nelimitate.</p><ul><li>Tot din Firmă</li><li>Mai multe firme într-un cont</li><li>Panou cu toate firmele</li></ul><Link href="/intra" className="btn btn-block">Începe gratuit</Link></div>
          </div>
          <p className="fine">Prețuri de lansare, fără TVA. Panoul de contabil e gratuit.</p>
        </section>

        <section id="intrebari" className="sec wrap faq" aria-labelledby="faq-t">
          <div className="sec-head" data-reveal><h2 id="faq-t" className="h2">Întrebări frecvente</h2></div>
          <div className="faq-list" data-reveal>
            {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>

        <section className="wrap" aria-labelledby="close-t">
          <div className="cta-band">
            <h2 id="close-t" className="h2">Încearcă Incasio pe facturile tale.</h2>
            <p>Pornești în două minute. Fără card, fără contract.</p>
            <div className="cta-actions">
              <Link href="/intra" className="btn btn-lg cta-white">Pornește gratuit</Link>
              <Link href="/intra?demo=1" className="btn btn-lg cta-ghost">Vezi demo-ul</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <Logo className="small-mark" />
        <span>© 2026 Incasio. Făcut în România.</span>
      </footer>
      <LandingMotion />
    </>
  );
}
