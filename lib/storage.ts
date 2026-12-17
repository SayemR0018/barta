import { BackupSchema, type BackupFile } from "@/lib/schemas";
import type { GenResult, OutreachItem, SavedReceiver, SenderProfile } from "@/lib/types";

export const KEYS = {
  sender: "barta:v1:sender",
  results: "barta:v1:results",
  outreach: "barta:v1:outreach",
  receivers: "barta:v1:receivers",
  proKey: "barta:v1:proKey",
  theme: "barta:v1:theme",
} as const;

const RESULT_CAP = 200;
const OUTREACH_CAP = 500;
const RECEIVER_CAP = 200;
const CHANGE = "barta:storage";

type Store = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  keys(): string[];
};

const memory = new Map<string, string>();
const memoryStore: Store = {
  getItem: (key) => (memory.has(key) ? memory.get(key)! : null),
  setItem: (key, value) => memory.set(key, value),
  removeItem: (key) => {
    memory.delete(key);
  },
  keys: () => [...memory.keys()],
};

let testStore: Store | null = null;

export function useMemoryStoreForTests(store?: Store): void {
  testStore = store ?? memoryStore;
  memory.clear();
}

function backend(): Store {
  if (testStore) return testStore;
  if (typeof window === "undefined") {
    throw new Error("Browser storage is only available in the browser.");
  }
  try {
    window.localStorage.setItem("__barta_probe__", "1");
    window.localStorage.removeItem("__barta_probe__");
    return {
      getItem: (key) => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
      removeItem: (key) => window.localStorage.removeItem(key),
      keys: () => Object.keys(window.localStorage),
    };
  } catch {
    return memoryStore;
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = backend().getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    backend().setItem(key, JSON.stringify(value));
    if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE));
  } catch {
    /* Private windows can throw. The in-memory store is the fallback. */
  }
}

export function onStoreChange(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(CHANGE, listener);
  return () => window.removeEventListener(CHANGE, listener);
}

export function getSender(): SenderProfile | null {
  return read<SenderProfile | null>(KEYS.sender, null);
}

export function saveSender(profile: SenderProfile): void {
  write(KEYS.sender, profile);
}

export function getResults(): GenResult[] {
  return read<GenResult[]>(KEYS.results, []);
}

export function getResult(id: string): GenResult | null {
  return getResults().find((item) => item.id === id) ?? null;
}

export function saveResult(result: GenResult): void {
  const next = [result, ...getResults().filter((item) => item.id !== result.id)];
  next.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  write(KEYS.results, next.slice(0, RESULT_CAP));
}

export function getOutreach(): OutreachItem[] {
  return read<OutreachItem[]>(KEYS.outreach, []);
}

export function saveOutreachItem(item: OutreachItem): void {
  const next = [item, ...getOutreach().filter((entry) => entry.id !== item.id)];
  next.sort((a, b) => {
    const aAt = a.events[0]?.at ?? "";
    const bAt = b.events[0]?.at ?? "";
    return aAt < bAt ? 1 : -1;
  });
  write(KEYS.outreach, next.slice(0, OUTREACH_CAP));
}

export function getReceivers(): SavedReceiver[] {
  return read<SavedReceiver[]>(KEYS.receivers, []);
}

export function saveReceiver(receiver: SavedReceiver): void {
  const next = [receiver, ...getReceivers().filter((item) => item.id !== receiver.id)];
  write(KEYS.receivers, next.slice(0, RECEIVER_CAP));
}

export function getProKey(): string | null {
  try {
    return backend().getItem(KEYS.proKey);
  } catch {
    return null;
  }
}

export function saveProKey(key: string | null): void {
  try {
    if (!key) backend().removeItem(KEYS.proKey);
    else backend().setItem(KEYS.proKey, key);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE));
  } catch {
    /* ignore quota and private-mode failures */
  }
}

export function serializeAll(): BackupFile {
  return {
    version: 1,
    sender: getSender(),
    results: getResults(),
    outreach: getOutreach(),
    receivers: getReceivers(),
    proKey: getProKey(),
  };
}

export function exportAll(): void {
  const blob = new Blob([JSON.stringify(serializeAll(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "barta-backup.json";
  link.click();
  URL.revokeObjectURL(url);
}

export function importAll(fileText: string): { results: number; outreach: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(fileText) as unknown;
  } catch {
    throw new Error("That backup file could not be read.");
  }
  const result = BackupSchema.safeParse(parsed);
  if (!result.success) throw new Error("That backup file could not be read.");
  const incoming = result.data;
  if (incoming.sender) saveSender(incoming.sender);
  for (const item of incoming.results) saveResult(item);
  for (const item of incoming.outreach) saveOutreachItem(item);
  for (const item of incoming.receivers) saveReceiver(item);
  if (incoming.proKey) saveProKey(incoming.proKey);
  return { results: getResults().length, outreach: getOutreach().length };
}

export function clearAll(): void {
  try {
    const store = backend();
    for (const key of store.keys()) {
      if (key.startsWith("barta:v1:")) store.removeItem(key);
    }
    if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE));
  } catch {
    /* ignore */
  }
}
