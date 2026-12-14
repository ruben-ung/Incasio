// Run: node --test lib/logic.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { aging, addDays, daysBetween, invoiceState, penalty, totals } from "./calc.ts";
import { defaultSteps, dueReminders, fill, nextStep } from "./reminders.ts";
import { parseUbl, splitNumber } from "./ubl.ts";
import type { Client, Firm, Invoice } from "./types.ts";

const firm: Firm = {
  id: "f", name: "Atelier Nord SRL", cui: "1", regCom: "", address: "", city: "", iban: "RO49AAAA1B31007593840000",
  bank: "", email: "", phone: "", series: "INC", nextNumber: 1, defaultTermDays: 30, vatPayer: true, penaltyRate: 14.5,
  steps: defaultSteps(),
};
const client: Client = {
  id: "c", firmId: "f", name: "Termocom SRL", cui: "2", regCom: "", address: "", city: "", email: "a@b.ro",
  phone: "0722 000 000", contact: "", notes: "", paused: false, createdAt: "",
};
const inv = (over: Partial<Invoice> = {}): Invoice => ({
  id: "i", firmId: "f", clientId: "c", series: "INC", number: "0241", issueDate: "2026-11-01", dueDate: "2026-12-01",
  lines: [{ desc: "Service", qty: 2, unit: "buc", price: 100, vat: 21 }], notes: "", payments: [], status: "issued",
  remindersPaused: false, source: "manual", createdAt: "", ...over,
});

test("totals with VAT and payments", () => {
  assert.deepEqual(totals(inv({ payments: [{ id: "p", date: "", amount: 42, method: "" }] })), {
    net: 200, vat: 42, gross: 242, paid: 42, balance: 200,
  });
});

test("dates", () => {
  assert.equal(daysBetween("2026-12-01", "2026-12-14"), 13);
  assert.equal(addDays("2026-12-25", 10), "2027-01-04");
});

test("invoice state", () => {
  assert.equal(invoiceState(inv(), "2026-11-20"), "in-termen");
  assert.equal(invoiceState(inv(), "2026-12-02"), "restanta");
  assert.equal(invoiceState(inv({ payments: [{ id: "p", date: "", amount: 242, method: "" }] }), "2026-12-30"), "platita");
  assert.equal(invoiceState(inv({ status: "draft" }), "2026-12-30"), "ciorna");
});

test("aging buckets", () => {
  const a = aging([inv(), inv({ id: "j", dueDate: "2026-08-01" })], "2026-12-14");
  assert.equal(a.d30, 242);
  assert.equal(a.over90, 242);
});

test("due reminders pick the latest reached step only, and stop when paid", () => {
  const due = dueReminders(firm, [inv()], [client], [], "2026-12-14"); // 13 days late → s3 (+10)
  assert.equal(due.length, 1);
  assert.equal(due[0].step.id, "s3");
  const logs = [{ id: "l", invoiceId: "i", stepId: "s3", channel: "sms" as const, to: "", sentAt: "" }];
  assert.equal(dueReminders(firm, [inv()], [client], logs, "2026-12-14").length, 0);
  assert.equal(nextStep(firm, inv(), logs)?.id, "s4");
  const paid = inv({ payments: [{ id: "p", date: "", amount: 242, method: "" }] });
  assert.equal(dueReminders(firm, [paid], [client], [], "2026-12-14").length, 0);
  assert.equal(dueReminders(firm, [inv()], [{ ...client, paused: true }], [], "2026-12-14").length, 0);
});

test("template fill", () => {
  const s = fill("{firma}: {numar} {suma} {zile}", firm, client, inv(), "2026-12-14");
  assert.equal(s, "Atelier Nord SRL: INC-0241 242,00 lei 13");
});

test("penalty interest", () => {
  assert.equal(penalty(10000, 14.5, 365), 1450);
  assert.equal(penalty(10000, 14.5, 0), 0);
});

test("UBL parse", () => {
  const xml = `<?xml version="1.0"?><Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cbc="x" xmlns:cac="y">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:efactura.mfinante.ro:CIUS-RO:1.0.1</cbc:CustomizationID>
  <cbc:ID>INC-0241</cbc:ID><cbc:IssueDate>2026-11-01</cbc:IssueDate><cbc:DueDate>2026-12-01</cbc:DueDate>
  <cbc:DocumentCurrencyCode>RON</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty><cac:Party><cac:PostalAddress><cbc:StreetName>Str. A 1</cbc:StreetName><cbc:CityName>Cluj</cbc:CityName></cac:PostalAddress>
  <cac:PartyTaxScheme><cbc:CompanyID>RO111</cbc:CompanyID></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>Atelier Nord SRL</cbc:RegistrationName><cbc:CompanyID>J12/1/2020</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party><cac:PostalAddress><cbc:StreetName>Bd. B 2</cbc:StreetName><cbc:CityName>Iași</cbc:CityName></cac:PostalAddress>
  <cac:PartyLegalEntity><cbc:RegistrationName>Termocom &amp; Fiii SRL</cbc:RegistrationName><cbc:CompanyID>222</cbc:CompanyID></cac:PartyLegalEntity>
  <cac:Contact><cbc:ElectronicMail>plati@termocom.ro</cbc:ElectronicMail></cac:Contact></cac:Party></cac:AccountingCustomerParty>
  <cac:LegalMonetaryTotal><cbc:PayableAmount currencyID="RON">242.00</cbc:PayableAmount></cac:LegalMonetaryTotal>
  <cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode="H87">2</cbc:InvoicedQuantity>
  <cac:Item><cbc:Name>Service</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>21</cbc:Percent></cac:ClassifiedTaxCategory></cac:Item>
  <cac:Price><cbc:PriceAmount currencyID="RON">100</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>`;
  const p = parseUbl(xml);
  assert.equal(p.number, "INC-0241");
  assert.equal(p.dueDate, "2026-12-01");
  assert.equal(p.customer.name, "Termocom & Fiii SRL");
  assert.equal(p.customer.cui, "222");
  assert.equal(p.customer.email, "plati@termocom.ro");
  assert.equal(p.supplier.cui, "111");
  assert.equal(p.supplier.regCom, "J12/1/2020");
  assert.deepEqual(p.lines, [{ desc: "Service", qty: 2, unit: "buc", price: 100, vat: 21 }]);
  assert.equal(p.payable, 242);
  assert.deepEqual(splitNumber("INC-0241"), { series: "INC", number: "0241" });
  assert.throws(() => parseUbl("<html></html>"));
});
