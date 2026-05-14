import { tmdb } from "../api/tmdb";
import { renderCards, showSkeletons } from "../components/card";
import { initNavbar } from "../components/navbar";
import { initReveal } from "../components/reveal";
import { getParam, isMobile, qsa } from "../utils";
import type { MovieCategory } from "../types/tmdb";

initNavbar();

const grid = document.getElementById("moviesGrid")!;
const loadMoreBtn = document.getElementById("loadMoreBtn") as HTMLButtonElement;

let currentCategory: MovieCategory =
  (getParam("category") as MovieCategory) ?? "trending";
let currentPage = 1;
let totalPages = 1;
let loading = false;

async function load(reset: boolean): Promise<void> {
  if (loading) return;
  loading = true;

  if (reset) {
    currentPage = 1;
    showSkeletons(grid, isMobile() ? 6 : 12);
  } else {
    loadMoreBtn.textContent = "Loading…";
    loadMoreBtn.disabled = true;
  }

  const data = await tmdb.byCategory(currentCategory, currentPage);

  if (reset) grid.innerHTML = "";

  totalPages = data.total_pages;
  renderCards(data.results, grid, reset ? 0 : 150);
  loadMoreBtn.hidden = currentPage >= totalPages;
  loadMoreBtn.textContent = "Load More";
  loadMoreBtn.disabled = false;
  loading = false;
}

function syncFilters(): void {
  qsa<HTMLButtonElement>(".filter").forEach((btn) => {
    btn.classList.toggle(
      "filter--active",
      btn.dataset.category === currentCategory,
    );
  });
}

qsa<HTMLButtonElement>(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.category === currentCategory) return;
    currentCategory = btn.dataset.category as MovieCategory;
    syncFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
    load(true);
  });
});

loadMoreBtn.addEventListener("click", () => {
  currentPage++;
  load(false);
});

syncFilters();
await load(true);
initReveal();
