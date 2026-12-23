/**
 * Where the sign-in token is kept. Defaulted to the plan's recommended option (not chosen by the user):
 *   'memory'  safest against injected scripts; signs out on every reload
 *   'session' survives reload; ends when the tab closes; readable by an injected script
 *   'local'   survives closing the browser until the token expires (8 h); readable by an injected script
 * The token is never logged.
 */
export type TokenStorage = 'memory' | 'session' | 'local';
export const TOKEN_STORAGE: TokenStorage = 'session';

const KEY = 'bolstock.token';
let memory: string | null = null;

function store(): Storage | null {
  try {
    if (TOKEN_STORAGE === 'session') return window.sessionStorage;
    if (TOKEN_STORAGE === 'local') return window.localStorage;
  } catch {
    /* storage blocked: fall back to memory */
  }
  return null;
}

export const tokenStore = {
  get(): string | null {
    const s = store();
    return s ? s.getItem(KEY) : memory;
  },
  set(token: string): void {
    const s = store();
    if (s) s.setItem(KEY, token);
    else memory = token;
  },
  clear(): void {
    const s = store();
    if (s) s.removeItem(KEY);
    memory = null;
  },
};
