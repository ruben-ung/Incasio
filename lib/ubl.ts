// Minimal reader for RO e-Factura UBL 2.1 invoices (CIUS-RO). Regex-based so it runs in the browser and in node tests.
// shortcut: ignores credit notes, allowances and multi-currency; upgrade to a real XML parser when those show up.

export type ParsedParty = { name: string; cui: string; regCom: string; address: string; city: string; email: string; phone: string };
export type ParsedInvoice = {
  number: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  supplier: ParsedParty;
  customer: ParsedParty;
  lines: { desc: string; qty: number; unit: string; price: number; vat: number }[];
  payable: number;
};

const P = "(?:[\\w-]+:)?";

function block(xml: string, tag: string) {
  const m = xml.match(new RegExp(`<${P}${tag}\\b[^>]*>([\\s\\S]*?)</${P}${tag}>`));
  return m ? m[1] : "";
}
function blocks(xml: string, tag: string) {
  return [...xml.matchAll(new RegExp(`<${P}${tag}\\b[^>]*>([\\s\\S]*?)</${P}${tag}>`, "g"))].map((m) => m[1]);
}
function val(xml: string, tag: string) {
  const m = xml.match(new RegExp(`<${P}${tag}\\b[^>]*>([^<]*)</${P}${tag}>`));
  return m ? decode(m[1].trim()) : "";
}
function decode(s: string) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

function party(xml: string): ParsedParty {
  const p = block(xml, "Party");
  const addr = block(p, "PostalAddress");
  const legal = block(p, "PartyLegalEntity");
  const tax = block(p, "PartyTaxScheme");
  const contact = block(p, "Contact");
  return {
    name: val(legal, "RegistrationName") || val(block(p, "PartyName"), "Name"),
    cui: (val(tax, "CompanyID") || val(legal, "CompanyID")).replace(/^RO/i, "").trim(),
    regCom: tax ? val(legal, "CompanyID") : "",
    address: [val(addr, "StreetName"), val(addr, "AdditionalStreetName")].filter(Boolean).join(", "),
    city: val(addr, "CityName"),
    email: val(contact, "ElectronicMail"),
    phone: val(contact, "Telephone"),
  };
}

export function parseUbl(xml: string): ParsedInvoice {
  if (!/<(?:[\w-]+:)?Invoice\b/.test(xml)) throw new Error("Fișierul nu pare o factură UBL (e-Factura).");
  // Strip line blocks before reading header-level fields so line IDs don't shadow the invoice ID.
  const header = xml.replace(new RegExp(`<${P}InvoiceLine\\b[\\s\\S]*?</${P}InvoiceLine>`, "g"), "");
  const headerNoParties = header
    .replace(new RegExp(`<${P}AccountingSupplierParty\\b[\\s\\S]*?</${P}AccountingSupplierParty>`), "")
    .replace(new RegExp(`<${P}AccountingCustomerParty\\b[\\s\\S]*?</${P}AccountingCustomerParty>`), "");
  const issueDate = val(headerNoParties, "IssueDate");
  const lines = blocks(xml, "InvoiceLine").map((l) => {
    const item = block(l, "Item");
    const qtyM = l.match(new RegExp(`<${P}InvoicedQuantity\\b([^>]*)>([^<]*)<`));
    const unit = qtyM?.[1].match(/unitCode="([^"]+)"/)?.[1] ?? "buc";
    return {
      desc: val(item, "Name") || val(item, "Description") || "Produs/serviciu",
      qty: Number(qtyM?.[2] ?? 1),
      unit: unit === "H87" || unit === "C62" ? "buc" : unit,
      price: Number(val(block(l, "Price"), "PriceAmount") || 0),
      vat: Number(val(block(item, "ClassifiedTaxCategory"), "Percent") || 0),
    };
  });
  return {
    number: val(headerNoParties, "ID"),
    issueDate,
    dueDate: val(headerNoParties, "DueDate") || val(block(headerNoParties, "PaymentMeans"), "PaymentDueDate") || issueDate,
    currency: val(headerNoParties, "DocumentCurrencyCode") || "RON",
    supplier: party(block(xml, "AccountingSupplierParty")),
    customer: party(block(xml, "AccountingCustomerParty")),
    lines,
    payable: Number(val(block(xml, "LegalMonetaryTotal"), "PayableAmount") || 0),
  };
}

/** Split "INC0241" / "INC-0241" / "INC 0241" into series + number. */
export function splitNumber(id: string) {
  const m = id.match(/^\s*([A-Za-z]+)[\s\-/]*(\d.*)$/);
  return m ? { series: m[1].toUpperCase(), number: m[2] } : { series: "", number: id.trim() };
}
