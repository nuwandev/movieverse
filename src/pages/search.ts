import { tmdb } from "../api/tmdb";
import { renderCards, showSkeletons } from "../components/card";
import { initNavbar } from "../components/navbar";
import { debounce, getParam, qs } from "../utils";

initNavbar();

const input = qs<HTMLInputElement>("#searchInput");
const btn = qs<HTMLButtonElement>("#searchBtn");
const grid = qs<HTMLElement>("#searchGrid");
const status = qs<HTMLElement>("#searchStatus");

const emptyState = `
  <div class="search-empty" style="grid-column:1/-1">
    <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
    <p>No results found. Try another title.</p>
  </div>
`;

async function runSearch(query: string): Promise<void> {
  query = query.trim();
  if (!query) {
    grid.innerHTML = "";
    status.textContent = "";
    return;
  }

  showSkeletons(grid, 10);
  status.textContent = "Searching…";

  const data = await tmdb.search(query);
  grid.innerHTML = "";

  if (data.results.length === 0) {
    status.textContent = `No results for "${query}"`;
    grid.innerHTML = emptyState;
    return;
  }

  status.textContent = `${data.total_results.toLocaleString()} results for "${query}"`;
  renderCards(data.results, grid);
}

const debouncedSearch = debounce(runSearch, 420);

btn.addEventListener("click", () => runSearch(input.value));
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runSearch(input.value);
});
input.addEventListener("input", () => {
  const val = input.value.trim();
  if (!val) {
    grid.innerHTML = "";
    status.textContent = "";
    return;
  }
  if (val.length >= 2) debouncedSearch(val);
});

const preQuery = getParam("q");
if (preQuery) {
  input.value = preQuery;
  await runSearch(preQuery);
}

input.focus();
