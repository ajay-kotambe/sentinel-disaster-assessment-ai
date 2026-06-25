import { ScanResult } from "./types";

// Attach to global to survive Next.js hot-module-reloads in dev mode.
// In production the module is a singleton anyway — this is a safe no-op there.
const g = global as typeof globalThis & {
  _sentinelStore?: Map<string, ScanResult>;
};

if (!g._sentinelStore) {
  g._sentinelStore = new Map<string, ScanResult>();
}

const store = g._sentinelStore;

export const resultStore = {
  set(id: string, result: ScanResult) {
    store.set(id, result);
    // Auto-expire after 1 hour
    setTimeout(() => store.delete(id), 60 * 60 * 1000);
  },

  get(id: string): ScanResult | undefined {
    return store.get(id);
  },

  has(id: string): boolean {
    return store.has(id);
  },

  delete(id: string) {
    store.delete(id);
  },
};
