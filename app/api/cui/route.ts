// Proxy to ANAF's public VAT-payer API (no key needed; browser calls are blocked by CORS).
const ANAF = "https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva";

export async function GET(req: Request) {
  const cui = new URL(req.url).searchParams.get("cui")?.replace(/\D/g, "") ?? "";
  if (!/^\d{2,10}$/.test(cui)) return Response.json({ error: "CUI-ul trebuie să aibă între 2 și 10 cifre." }, { status: 400 });
  const data = new Date().toISOString().slice(0, 10);
  try {
    const r = await fetch(ANAF, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([{ cui: Number(cui), data }]),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return Response.json({ error: "ANAF nu răspunde acum. Completează manual." }, { status: 502 });
    const j = await r.json();
    const f = j?.found?.[0];
    if (!f) return Response.json({ error: "Nu am găsit acest CUI la ANAF." }, { status: 404 });
    const g = f.date_generale ?? {};
    const sed = f.adresa_sediu_social ?? {};
    return Response.json({
      name: g.denumire ?? "",
      address: g.adresa ?? "",
      regCom: g.nrRegCom ?? "",
      phone: g.telefon ?? "",
      city: sed.sdenumire_Localitate ?? "",
      vat: Boolean(f.inregistrare_scop_Tva?.scpTVA),
      active: !(f.stare_inactiv?.statusInactivi),
    });
  } catch {
    return Response.json({ error: "ANAF nu răspunde acum. Completează manual." }, { status: 504 });
  }
}
