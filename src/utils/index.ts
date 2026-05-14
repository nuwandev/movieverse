export function formatYear(date: string): string {
  return date?.slice(0, 4) ?? "N/A";
}

export function formatRating(score: number): string {
  return score > 0 ? score.toFixed(1) : "—";
}

export function formatRuntime(mins: number): string {
  if (!mins) return "N/A";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatMoney(amount: number): string {
  if (!amount) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}

export function qs<T extends Element>(selector: string, root: Document | Element = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing: ${selector}`);
  return el;
}

export function qsa<T extends Element>(selector: string, root: Document | Element = document): T[] {
  return [...root.querySelectorAll<T>(selector)];
}

export function debounce<T extends (...args: Parameters<T>) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

export function getParam(key: string): string | null {
  return new URLSearchParams(window.location.search).get(key);
}

export function isMobile(): boolean {
  return window.innerWidth <= 768;
}
