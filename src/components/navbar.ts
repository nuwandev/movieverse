import { qsa } from "../utils";

export function initNavbar(): void {
  const navbar = document.querySelector<HTMLElement>(".navbar")!;
  const toggle = document.querySelector<HTMLButtonElement>(".navbar__toggle")!;
  const drawer = document.querySelector<HTMLElement>(".navbar__drawer")!;

  document.body.classList.add("page-entering");
  requestAnimationFrame(() => {
    document.body.classList.remove("page-entering");
  });

  window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-entering", "page-leaving");
  });

  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    )
      return;

    const url = new URL(link.href, globalThis.location.href);
    if (url.origin !== globalThis.location.origin) return;
    if (
      url.pathname === globalThis.location.pathname &&
      url.search === globalThis.location.search &&
      url.hash === globalThis.location.hash
    )
      return;

    e.preventDefault();
    document.body.classList.add("page-leaving");
    globalThis.setTimeout(() => {
      globalThis.location.href = url.href;
    }, 140);
  });

  window.addEventListener(
    "scroll",
    () => {
      navbar.classList.toggle("navbar--solid", window.scrollY > 48);
    },
    { passive: true },
  );

  toggle.addEventListener("click", () => {
    const open = drawer.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("open")) {
      drawer.classList.remove("open");
      toggle.classList.remove("open");
      document.body.style.overflow = "";
    }
  });

  drawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      drawer.classList.remove("open");
      toggle.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  const path = globalThis.location.pathname;

  qsa<HTMLAnchorElement>(".navbar__links a, .navbar__drawer a").forEach(
    (link) => {
      const href = new URL(link.href).pathname;
      const isHome =
        (path === "/" || path.endsWith("index.html")) &&
        (href === "/" || href.endsWith("index.html"));
      const isMatch = !isHome && path.endsWith(href.split("/").pop() ?? "");
      link.classList.toggle("active", isHome || isMatch);
    },
  );
}
