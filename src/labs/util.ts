// Per-viewer convenience only; every read/write tolerates blocked storage.
export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = localStorage.getItem(`aiws-labs:${key}`);
      return v ? (JSON.parse(v) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(`aiws-labs:${key}`, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  },
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
