export interface Store {
  read<T>(key: string): T | null;
  write(key: string, value: unknown): void;
  remove(key: string): void;
}

/** localStorage that degrades to memory: blocked storage and SSR must not break the page. */
export function createStore(persist: boolean): Store {
  const memory = new Map<string, string>();
  let local: Storage | null = null;
  try {
    local = persist && typeof window !== 'undefined' ? window.localStorage : null;
  } catch { /* blocked by the browser */ }

  return {
    read(key) {
      try {
        const raw = local ? local.getItem(`mahtab:${key}`) : memory.get(key);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    write(key, value) {
      const raw = JSON.stringify(value);
      memory.set(key, raw);
      try { local?.setItem(`mahtab:${key}`, raw); } catch { /* full or blocked */ }
    },
    remove(key) {
      memory.delete(key);
      try { local?.removeItem(`mahtab:${key}`); } catch { /* blocked */ }
    },
  };
}
