"use client";
import { useMemo, useSyncExternalStore } from "react";
import { todayISO } from "./calc";
import { dueReminders } from "./reminders";
import { useWorkspace } from "./store";

const noop = () => () => {};
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/** Active firm slice of the workspace. Call only below the app shell (workspace is guaranteed). */
export function useActive() {
  const ws = useWorkspace()!;
  const today = todayISO();
  return useMemo(() => {
    const firm = ws.firms.find((f) => f.id === ws.activeFirmId) ?? ws.firms[0];
    const clients = ws.clients.filter((c) => c.firmId === firm.id);
    const invoices = ws.invoices.filter((i) => i.firmId === firm.id);
    const logs = ws.logs;
    const due = dueReminders(firm, invoices, clients, logs, today);
    const clientById = new Map(clients.map((c) => [c.id, c]));
    return { ws, firm, clients, invoices, logs, due, today, clientById };
  }, [ws, today]);
}

const subUrl = (f: () => void) => (window.addEventListener("popstate", f), () => window.removeEventListener("popstate", f));
/** Read one query-string value without Suspense or effects (null during SSR). */
export const useQuery = (name: string) =>
  useSyncExternalStore(subUrl, () => new URLSearchParams(window.location.search).get(name), () => null);
