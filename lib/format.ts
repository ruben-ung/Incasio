const lei = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const leiShort = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });

export const money = (n: number) => `${lei.format(n)} lei`;
export const moneyShort = (n: number) => `${leiShort.format(Math.round(n))} lei`;
export const num = (n: number) => lei.format(n);

export function dateRo(iso: string) {
  if (!iso) return "";
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
}

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).slice(0, 18);

/** Romanian phone to international digits for wa.me / sms links. */
export function phoneIntl(p: string) {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("40")) return d;
  if (d.startsWith("0")) return "4" + d;
  return d;
}

export function plural(n: number, one: string, many: string) {
  return n === 1 ? `1 ${one}` : `${n} ${n % 100 >= 20 || (n > 0 && n % 100 === 0) ? "de " : ""}${many}`;
}
