"use client";
// Workspace store: one JSON document per account.
// Local mode keeps it in localStorage; when Supabase env vars exist and the user is signed in, it also syncs
// to table `workspaces` (see supabase/schema.sql).
// shortcut: whole-document sync, last write wins; move to normalized tables when several people edit one firm at once.
import { useSyncExternalStore } from "react";
import { demoWorkspace, emptyWorkspace } from "./demo";
import { supabase } from "./supabase";
import type { Workspace } from "./types";

const KEY = "incasio.workspace.v1";
const MODE_KEY = "incasio.mode";
type Mode = "demo" | "local" | "cloud";

let state: Workspace | null = null;
let mode: Mode | null = null;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): Workspace | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Workspace) : null;
  } catch {
    return null;
  }
}
function persist() {
  try {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
    if (mode) localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

let syncTimer: ReturnType<typeof setTimeout> | undefined;
export let syncError = "";
function scheduleSync() {
  if (mode !== "cloud" || !supabase) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    const { data } = await supabase!.auth.getUser();
    if (!data.user || !state) return;
    const { error } = await supabase!.from("workspaces").upsert({ user_id: data.user.id, data: state, updated_at: new Date().toISOString() });
    syncError = error ? "Nu am putut salva în cloud. Datele rămân pe acest dispozitiv." : "";
    emit();
  }, 800);
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = read();
  mode = (localStorage.getItem(MODE_KEY) as Mode) || null;
}

export function subscribe(l: () => void) {
  ensureLoaded();
  listeners.add(l);
  return () => listeners.delete(l);
}

/** null while loading on the server / before hydration; undefined-free once mounted. */
export function useWorkspace(): Workspace | null {
  return useSyncExternalStore(subscribe, () => (ensureLoaded(), state), () => null);
}
export function useMode(): Mode | null {
  return useSyncExternalStore(subscribe, () => (ensureLoaded(), mode), () => null);
}

export function update(fn: (ws: Workspace) => void) {
  ensureLoaded();
  if (!state) return;
  const next = structuredClone(state);
  fn(next);
  state = next;
  persist();
  emit();
  scheduleSync();
}

export function startDemo() {
  ensureLoaded();
  state = demoWorkspace();
  mode = "demo";
  persist();
  emit();
}

export function startLocal() {
  ensureLoaded();
  state = emptyWorkspace();
  mode = "local";
  persist();
  emit();
}

/** After Supabase sign-in: load the cloud copy, or upload the local one if the account is new. */
export async function startCloud() {
  ensureLoaded();
  if (!supabase) return;
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  const { data } = await supabase.from("workspaces").select("data").eq("user_id", u.user.id).maybeSingle();
  state = (data?.data as Workspace) ?? (mode === "local" && state ? state : emptyWorkspace());
  mode = "cloud";
  persist();
  emit();
  if (!data) scheduleSync();
}

export async function signOut() {
  if (mode === "cloud" && supabase) await supabase.auth.signOut();
  state = null;
  mode = null;
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(MODE_KEY);
  } catch {}
  emit();
}

export function replaceWorkspace(ws: Workspace) {
  ensureLoaded();
  state = ws;
  persist();
  emit();
  scheduleSync();
}
