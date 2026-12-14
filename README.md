# Incasio

Facturile tale, plătite la timp. Remindere în trepte (e-mail, SMS, WhatsApp) până la somație, pentru firmele din România.

## Ce face acum
- **Pagina de prezentare** (`/`) cu biletul care se perforează la scroll.
- **Demo** (`/intra` → „Încearcă demo-ul”): o firmă fictivă, totul în browser.
- **Facturi**: creare, editare, ciornă/emitere, TVA 21/11/0%, plăți parțiale, duplicare, PDF prin tipărire.
- **Clienți**: completare automată după CUI de la ANAF (`/api/cui`), fișă client, extras de cont, oprire remindere.
- **Remindere**: coada zilei (mesaj gata completat, se deschide în e-mail / SMS / WhatsApp), istoric, editor de trepte.
- **Somație** tipăribilă, cu dobânda legală penalizatoare (Legea 72/2013) calculată.
- **Import**: XML e-Factura (UBL), arhiva ZIP din SPV, CSV.
- **Panou de contabil**: mai multe firme, ordonate după restanțe.
- **Backup / restaurare** JSON, instalabilă pe telefon (manifest + iconiță).

## Rulare locală
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # testele de logică (TVA, scadențe, remindere, import UBL)
```

## Publicare (pași pentru tine, 10 minute)
1. **GitHub**: creează un repo gol `incasio`, apoi în folderul proiectului:
   `git remote add origin https://github.com/<contul-tau>/incasio.git && git push -u origin main`
2. **Vercel**: vercel.com → Add New → Project → importă repo-ul → Deploy. Merge și fără Supabase (doar demo + mod local).
3. **Supabase** (pentru conturi cu salvare în cloud):
   - supabase.com → New project.
   - SQL Editor → rulează `supabase/schema.sql`.
   - Authentication → URL Configuration → Site URL = adresa de pe Vercel; adaugă `https://<adresa>/intra` la Redirect URLs.
   - Project Settings → API → copiază `Project URL` și `anon public key`.
   - În Vercel → Settings → Environment Variables:
     `NEXT_PUBLIC_SUPABASE_URL` și `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Redeploy.

## Încă nu face (de știut)
- Nu trimite singur e-mailuri din server: pregătește mesajul și îl deschide în aplicația ta. Trimiterea automată cere un furnizor de e-mail (ex. Resend) și un cron pe Vercel.
- Nu se conectează direct la SPV/ANAF (cere certificat digital calificat); facturile vin prin import XML/ZIP.
- Nu transmite facturile create aici în e-Factura.
- Abonamentele (Stripe) nu sunt legate.
- Salvarea în cloud e un singur document per cont; ultima salvare câștigă.
