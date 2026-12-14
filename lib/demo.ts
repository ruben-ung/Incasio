import { addDays, todayISO } from "./calc.ts";
import { defaultSteps } from "./reminders.ts";
import type { Client, Firm, Invoice, ReminderLog, Workspace } from "./types.ts";

export function blankFirm(id: string, name = "Firma mea SRL"): Firm {
  return {
    id, name, cui: "", regCom: "", address: "", city: "", iban: "", bank: "", email: "", phone: "",
    series: "FCT", nextNumber: 1, defaultTermDays: 30, vatPayer: true, penaltyRate: 14.5, steps: defaultSteps(),
  };
}

export function emptyWorkspace(): Workspace {
  return { version: 1, role: "patron", activeFirmId: "f1", firms: [blankFirm("f1")], clients: [], invoices: [], logs: [] };
}

// Synthetic demo data: fictional firms, dates relative to today so the demo never goes stale.
export function demoWorkspace(): Workspace {
  const t = todayISO();
  const firm: Firm = {
    ...blankFirm("f1", "Atelier Nord SRL"),
    cui: "40123456", regCom: "J12/1840/2019", address: "Str. Fabricii 14", city: "Cluj-Napoca",
    iban: "RO49BTRL01301202R12345XX", bank: "Banca Transilvania", email: "office@ateliernord.ro", phone: "0740 112 233",
    series: "AN", nextNumber: 249,
  };
  const firm2: Firm = {
    ...blankFirm("f2", "Verde Logistic SRL"),
    cui: "38990112", city: "Oradea", iban: "RO66RNCB0082044581230001", series: "VL", nextNumber: 87,
  };
  const c = (id: string, name: string, cui: string, city: string, email: string, phone: string, contact: string, firmId = "f1"): Client => ({
    id, firmId, name, cui, regCom: "", address: "", city, email, phone, contact, notes: "", paused: false, createdAt: t,
  });
  const clients: Client[] = [
    c("c1", "Termocom Instal SRL", "31245780", "Cluj-Napoca", "contabilitate@termocom-demo.ro", "0722 410 118", "dl. Pop"),
    c("c2", "Brutăria Someș SRL", "29870011", "Dej", "office@somes-demo.ro", "0745 900 210", "dna Rusu"),
    c("c3", "Vitrina Design SRL", "40551234", "Cluj-Napoca", "plati@vitrina-demo.ro", "0751 220 330", ""),
    c("c4", "Agro Câmpia SRL", "18452300", "Turda", "agro@campia-demo.ro", "0733 501 777", "dl. Moldovan"),
    c("c5", "Clinica Dental Arc SRL", "36780045", "Florești", "receptie@arc-demo.ro", "0766 340 015", "dr. Ilie"),
    c("c6", "Montaj Rapid PFA", "42001987", "Gherla", "montaj.rapid@demo.ro", "0729 118 640", "Andrei"),
    c("c7", "Hotel Belvedere SRL", "21009876", "Cluj-Napoca", "achizitii@belvedere-demo.ro", "0264 450 300", "dna Pavel"),
    c("c8", "Cafeneaua Veche SRL", "44100322", "Bistrița", "cafeneaua@demo.ro", "0757 600 908", ""),
    c("c9", "Depozit Vest SRL", "30111222", "Oradea", "plati@depozitvest-demo.ro", "0744 300 101", "", "f2"),
    c("c10", "Mobila Crișana SRL", "27650987", "Oradea", "office@crisana-demo.ro", "0755 222 404", "", "f2"),
  ];
  let n = 230;
  const inv = (clientId: string, issueAgo: number, term: number, lines: Invoice["lines"], paid = 0, firmId = "f1", series = "AN"): Invoice => {
    const issueDate = addDays(t, -issueAgo);
    const id = `i${n}`;
    const gross = lines.reduce((s, l) => s + l.qty * l.price * (1 + l.vat / 100), 0);
    const pay = paid ? [{ id: `p${n}`, date: addDays(issueDate, Math.min(term, issueAgo)), amount: Math.round(gross * paid * 100) / 100, method: "Transfer bancar" }] : [];
    return {
      id, firmId, clientId, series, number: String(n++).padStart(4, "0"), issueDate, dueDate: addDays(issueDate, term),
      lines, notes: "", payments: pay, status: "issued", remindersPaused: false, source: "manual", createdAt: issueDate,
    };
  };
  const L = (desc: string, qty: number, price: number, unit = "buc", vat = 21) => ({ desc, qty, unit, price, vat });
  const invoices: Invoice[] = [
    inv("c1", 48, 30, [L("Revizie centrală termică", 6, 450, "buc"), L("Piese schimb", 1, 1860)]),
    inv("c2", 75, 30, [L("Mentenanță utilaje panificație", 1, 7200, "lună")]),
    inv("c3", 22, 15, [L("Montaj vitrine frigorifice", 2, 2350)]),
    inv("c4", 120, 30, [L("Reparație tractor", 1, 9800, "lucrare"), L("Ulei hidraulic", 40, 28, "l")]),
    inv("c5", 35, 30, [L("Instalare aer condiționat", 3, 1450)], 0.5),
    inv("c6", 12, 30, [L("Închiriere schelă", 14, 85, "zi")]),
    inv("c7", 41, 14, [L("Service bucătărie profesională", 1, 5400, "lucrare")]),
    inv("c8", 9, 7, [L("Igienizare instalații", 1, 980, "lucrare")]),
    inv("c1", 95, 30, [L("Revizie anuală", 4, 450)], 1),
    inv("c3", 60, 30, [L("Proiectare mobilier", 1, 3100, "proiect")], 1),
    inv("c2", 18, 30, [L("Mentenanță utilaje panificație", 1, 7200, "lună")]),
    inv("c7", 5, 30, [L("Contract mentenanță", 1, 2600, "lună")]),
    inv("c4", 28, 30, [L("Piese motor", 1, 4150)], 1),
    inv("c9", 50, 30, [L("Transport marfă Oradea–Arad", 6, 1200, "cursă")], 0, "f2", "VL"),
    inv("c10", 20, 30, [L("Transport mobilier", 3, 1650, "cursă")], 0, "f2", "VL"),
  ];
  // Reminders already sent, so the demo shows punched tickets.
  const logs: ReminderLog[] = [];
  const log = (invoiceId: string, stepId: string, ago: number, channel: ReminderLog["channel"] = "email") =>
    logs.push({ id: `l${logs.length}`, invoiceId, stepId, channel, to: "", sentAt: addDays(t, -ago) + "T09:00:00" });
  log("i230", "s1", 21); log("i230", "s2", 15); log("i230", "s3", 8, "sms");
  log("i231", "s1", 48); log("i231", "s2", 42); log("i231", "s3", 35, "sms"); log("i231", "s4", 25, "whatsapp");
  log("i233", "s2", 87); log("i233", "s3", 80, "sms"); log("i233", "s4", 70, "whatsapp"); log("i233", "s5", 60);
  log("i236", "s2", 24); log("i236", "s3", 17, "sms");
  log("i234", "s1", 8);
  return { version: 1, role: "patron", activeFirmId: "f1", firms: [firm, firm2], clients, invoices, logs };
}
