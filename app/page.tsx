import Link from "next/link";
import "./landing.css";
import { HeroTicket } from "@/components/hero-ticket";
import { Reveal } from "@/components/reveal";
import { TicketStock } from "@/components/ticket";
import { Icon } from "@/components/icon";

const faq = [
  {
    q: "Trebuie să renunț la programul meu de facturare?",
    a: "Nu. Poți încărca XML-urile din e-Factura, indiferent cu ce program le emiți (SmartBill, Oblio, FGO sau altul), ori poți scrie facturi simple direct în Incasio. Conectarea directă la SPV-ul ANAF e în lucru.",
  },
  {
    q: "Clienții mei vor ști că scrie un program?",
    a: "Mesajele pleacă în numele firmei tale, de pe e-mailul și telefonul tău, cu textele tale. Tu alegi tonul fiecărei trepte și vezi fiecare mesaj înainte să-l trimiți.",
  },
  {
    q: "Ce se întâmplă când clientul plătește?",
    a: "Înregistrezi plata cu un tap (integral sau parțial) și reminderele pentru factura aceea se opresc imediat. Clientul nu mai primește nimic.",
  },
  {
    q: "Pot trimite o somație de plată din aplicație?",
    a: "Da. Ultima treaptă e o somație, pe care o poți și tipări sau salva ca PDF, cu dobânda legală penalizatoare calculată. Dacă nici atunci nu plătește, urmează ordonanța de plată sau un partener de recuperare.",
  },
  {
    q: "Unde sunt ținute datele?",
    a: "În modul demo, doar în browserul tău. Cu cont, într-o bază de date în care fiecare firmă își vede numai datele ei.",
  },
];

export default function Home() {
  return (
    <>
      <header className="topbar">
        <Link href="/" className="wordmark" aria-label="Incasio, acasă">incasio<b>.</b></Link>
        <nav aria-label="Principal">
          <a href="#cum" className="btn btn-quiet btn-sm hide-sm">Cum funcționează</a>
          <a href="#preturi" className="btn btn-quiet btn-sm hide-sm">Prețuri</a>
          <Link href="/intra" className="btn btn-sm">Intră</Link>
        </nav>
      </header>

      <main>
        <HeroTicket />

        <section id="cum" className="sec wrap" aria-labelledby="cum-t">
          <div className="sec-head" data-reveal>
            <h2 id="cum-t" className="h1">Nu mai suni tu. Nu mai uiți nimic.</h2>
            <p>
              Aproape o factură din trei între firme se plătește târziu sau deloc. Nu pentru că oamenii sunt rău-intenționați, ci pentru că nimeni nu le amintește la timp.
              <br /><cite>Sursa: EOS, sondajul European Payment Practices.</cite>
            </p>
          </div>
          <ol className="steps-rows">
            <li data-reveal>
              <span className="n" aria-hidden="true">1</span>
              <h3>Aduci facturile</h3>
              <p>Încarci XML-urile din e-Factura, un fișier CSV sau scrii factura direct în Incasio. Clientul se completează singur după CUI.</p>
              <div className="tags"><span className="tag">e-Factura XML</span><span className="tag">CSV</span><span className="tag">Manual</span></div>
            </li>
            <li data-reveal>
              <span className="n" aria-hidden="true">2</span>
              <h3>Alegi treptele</h3>
              <p>Cinci trepte gata scrise, de la „vă reamintim cu drag” la somație. Schimbi zilele, canalul și textul cum vrei.</p>
              <div className="tags"><span className="tag">E-mail</span><span className="tag">SMS</span><span className="tag">WhatsApp</span></div>
            </li>
            <li data-reveal>
              <span className="n" aria-hidden="true">3</span>
              <h3>Incasio îți spune pe cine să anunți</h3>
              <p>În fiecare zi vezi exact ce reminder e de trimis și către cine. Un tap și pleacă, cu mesajul deja completat cu suma, scadența și IBAN-ul.</p>
              <div className="tags"><span className="tag">Coada zilei</span><span className="tag">Istoric</span></div>
            </li>
            <li data-reveal>
              <span className="n" aria-hidden="true">4</span>
              <h3>Plata oprește tot</h3>
              <p>Marchezi factura plătită și reminderele ei se opresc. În panou vezi cât mai ai de încasat și de cât timp.</p>
              <div className="tags"><span className="tag tag-paid">Achitat</span><span className="tag">Plăți parțiale</span></div>
            </li>
          </ol>
        </section>

        <section className="sec wrap" aria-labelledby="msg-t">
          <div className="sec-head" data-reveal>
            <h2 id="msg-t" className="h1">Politicos la început. Ferm când trebuie.</h2>
            <p>Așa arată trei din cele cinci trepte, cu textele care vin implicit. Firma ta rămâne amabilă; partea incomodă o face Incasio.</p>
          </div>
          <div className="msgs">
            <article className="msg-letter" data-reveal>
              <div className="from"><span>De la: Atelier Nord SRL</span><span>3 zile după scadență</span></div>
              <h3>Factura AN-0241 a depășit scadența</h3>
              <p>Bună ziua, dl. Pop!</p>
              <p>Factura AN-0241 (12.480,00 lei) a ajuns la scadență pe 01.12 și nu am primit încă plata. Poate s-a pierdut printre e-mailuri: o găsiți atașată.</p>
              <p>Mulțumim,<br />Atelier Nord SRL</p>
            </article>
            <div className="msg-phone" data-reveal>
              <span className="who"><Icon name="sms" /> SMS · la 10 zile</span>
              <p className="bubble">Atelier Nord SRL: factura AN-0241 de 12.480,00 lei este restantă de 10 zile. Vă rugăm să efectuați plata în IBAN RO49 BTRL… Mulțumim!<time>09:00</time></p>
            </div>
            <div className="msg-phone" data-reveal>
              <span className="who"><Icon name="whatsapp" /> WhatsApp · la 20 de zile</span>
              <p className="bubble wa">Bună ziua, dl. Pop. Factura AN-0241 (12.480,00 lei) este restantă de 20 de zile. Ne puteți spune când efectuați plata? Mulțumim, Atelier Nord SRL<time>09:00</time></p>
              <p className="msg-caption">Exemple cu date fictive.</p>
            </div>
          </div>
        </section>

        <section className="sec wrap acct" aria-labelledby="acct-t">
          <div className="sec-head" data-reveal>
            <h2 id="acct-t" className="h1">Ești contabil? Vezi toate firmele într-un singur loc.</h2>
            <p>Panoul de contabil e gratuit. Vezi la care dintre clienții tăi s-au blocat banii și îi ajuți să-i recupereze. Pentru fiecare firmă adusă primești un comision din abonament.</p>
            <div><Link href="/intra?rol=contabil" className="btn">Deschide panoul de contabil <Icon name="sageata" /></Link></div>
          </div>
          <ul className="fan" data-reveal aria-label="Exemplu de panou de contabil, date fictive">
            {[
              { n: "Atelier Nord SRL", a: "43.481 lei", m: "7 facturi restante · cea mai veche de 90 de zile", p: 5, t: "Somație" },
              { n: "Verde Logistic SRL", a: "14.701 lei", m: "2 facturi restante", p: 2, t: "În trepte" },
              { n: "Brutăria Someș SRL", a: "0 lei", m: "Toate plătite", p: 0, t: "La zi" },
            ].map((x, i) => (
              <li key={x.n} className="fan-ticket" style={{ "--i": i } as React.CSSProperties}>
                <TicketStock className="ticket-stock" id={`fan${i}`} bandY={0.3 + i * 0.1} />
                <span className="fan-serial">BILET · {x.n.toUpperCase()}</span>
                <span className="fan-amount">{x.a}</span>
                <span className="fan-meta">{x.m}</span>
                <span className="fan-foot">
                  <span className="punches" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k < x.p ? "on" : ""} />)}</span>
                  <span className={x.p === 0 ? "tag tag-paid" : x.p > 3 ? "tag tag-late" : "tag"}>{x.t}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="preturi" className="sec wrap" aria-labelledby="pret-t">
          <div className="sec-head" data-reveal>
            <h2 id="pret-t" className="h1">Plătești după câte facturi trimiți.</h2>
            <p>Încerci gratuit, fără card. Abonamentul începe doar când ești convins.</p>
          </div>
          <div className="fares" data-reveal>
            <div className="fare"><h3>Mic</h3><span className="price">49 <small>lei/lună</small></span><p>Până la 50 de facturi pe lună. Toate treptele și canalele.</p></div>
            <div className="fare hot"><h3>Firmă</h3><span className="price">99 <small>lei/lună</small></span><p>Până la 300 de facturi pe lună, mai mulți utilizatori, export pentru contabil.</p></div>
            <div className="fare"><h3>Mare</h3><span className="price">149 <small>lei/lună</small></span><p>Facturi nelimitate și mai multe firme în același cont.</p></div>
          </div>
          <p className="fine">Prețuri de lansare, fără TVA. Panoul de contabil e gratuit.</p>
        </section>

        <section className="sec wrap faq" aria-labelledby="faq-t">
          <div className="sec-head" data-reveal><h2 id="faq-t" className="h1">Întrebări puse des</h2></div>
          <div data-reveal>
            {faq.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </section>

        <section className="wrap" aria-labelledby="close-t">
          <div className="close-ticket" data-reveal>
            <TicketStock className="ticket-stock" id="close" bandY={0.55} />
            <h2 id="close-t">Primul bilet e gratuit.</h2>
            <div className="actions">
              <Link href="/intra" className="btn btn-primary">Pornește gratuit</Link>
              <Link href="/intra?demo=1" className="btn">Vezi demo-ul</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <span>© 2026 Incasio</span>
        <span>Făcut în România, pentru firmele care vor să fie plătite la timp.</span>
      </footer>
      <Reveal />
    </>
  );
}
