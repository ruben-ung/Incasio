export type Channel = "email" | "sms" | "whatsapp";
export type Tone = "prietenos" | "ferm" | "somatie";

export type Firm = {
  id: string;
  name: string;
  cui: string;
  regCom: string;
  address: string;
  city: string;
  iban: string;
  bank: string;
  email: string;
  phone: string;
  series: string;
  nextNumber: number;
  defaultTermDays: number;
  vatPayer: boolean;
  /** Dobânda legală penalizatoare, % pe an (rata de referință BNR + 8 pp, Legea 72/2013). */
  penaltyRate: number;
  steps: Step[];
};

export type Client = {
  id: string;
  firmId: string;
  name: string;
  cui: string;
  regCom: string;
  address: string;
  city: string;
  email: string;
  phone: string;
  contact: string;
  notes: string;
  paused: boolean;
  createdAt: string;
};

export type Line = { desc: string; qty: number; unit: string; price: number; vat: number };

export type Payment = { id: string; date: string; amount: number; method: string };

export type Invoice = {
  id: string;
  firmId: string;
  clientId: string;
  series: string;
  number: string;
  issueDate: string;
  dueDate: string;
  lines: Line[];
  notes: string;
  payments: Payment[];
  status: "draft" | "issued" | "cancelled";
  remindersPaused: boolean;
  source: "manual" | "import" | "efactura";
  createdAt: string;
};

export type Step = {
  id: string;
  offsetDays: number;
  channel: Channel;
  tone: Tone;
  subject: string;
  body: string;
};

export type ReminderLog = {
  id: string;
  invoiceId: string;
  stepId: string;
  channel: Channel;
  to: string;
  sentAt: string;
};

export type Workspace = {
  version: 1;
  role: "patron" | "contabil";
  activeFirmId: string;
  firms: Firm[];
  clients: Client[];
  invoices: Invoice[];
  logs: ReminderLog[];
};
