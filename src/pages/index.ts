import { tmdb, backdropUrl } from "../api/tmdb";
import { renderCards, showSkeletons } from "../components/card";
import { initNavbar } from "../components/navbar";
import { initReveal } from "../components/reveal";
import { formatRating, formatYear, isMobile, qs } from "../utils";
import type { Movie } from "../types/tmdb";

initNavbar();

let heroMovies: Movie[] = [];
let heroIndex = 0;
let rotateTimer: ReturnType<typeof setInterval>;
let transitioning = false;

function getHomeSectionCount(): number {
  return isMobile() ? 8 : 14;
}

const heroBgPrev = qs<HTMLElement>(".hero__bg--prev");
const heroBgNext = qs<HTMLElement>(".hero__bg--next");
const heroTitle = qs<HTMLElement>("#heroTitle");
const heroOverview = qs<HTMLElement>("#heroOverview");
const heroMeta = qs<HTMLElement>("#heroMeta");
const heroCta = qs<HTMLAnchorElement>("#heroCta");
const dotsWrap = qs<HTMLElement>(".hero__indicators");

function crossfade(url: string): void {
  heroBgNext.style.backgroundImage = `url(${url})`;
  heroBgNext.classList.add("visible");
  setTimeout(() => {
    heroBgPrev.style.backgroundImage = `url(${url})`;
    heroBgNext.classList.remove("visible");
  }, 520);
}

function setHero(movie: Movie, animate = true): void {
  if (animate) {
    heroTitle.style.cssText =
      "opacity:0;transform:translateY(10px);transition:none";
    heroOverview.style.cssText = "opacity:0;transition:none";
  }

  if (movie.backdrop_path) crossfade(backdropUrl(movie.backdrop_path));

  setTimeout(
    () => {
      heroTitle.textContent = movie.title;
      heroOverview.textContent = movie.overview ?? "";
      heroCta.href = `/detail.html?id=${movie.id}`;

      heroMeta.innerHTML = `
      <span class="hero__rating">
        <svg viewBox="0 0 12 12" style="width:13px;height:13px;fill:currentColor">
          <path d="M6 1l1.5 3 3.5.5-2.5 2.5.5 3.5L6 9l-3 1.5.5-3.5L1 4.5l3.5-.5z"/>
        </svg>
        ${formatRating(movie.vote_average)}
      </span>
      <span class="hero__sep"></span>
      <span>${formatYear(movie.release_date)}</span>
      ${movie.vote_count ? `<span class="hero__sep"></span><span>${movie.vote_count.toLocaleString()} votes</span>` : ""}
    `;

      if (animate) {
        requestAnimationFrame(() => {
          heroTitle.style.cssText =
            "opacity:1;transform:none;transition:opacity .4s ease,transform .4s ease";
          heroOverview.style.cssText =
            "opacity:1;transition:opacity .4s ease .1s";
        });
      }
    },
    animate ? 180 : 0,
  );
}

function buildDots(): void {
  dotsWrap.innerHTML = heroMovies
    .map(
      (_, i) =>
        `<button class="hero__dot${i === 0 ? " hero__dot--active" : ""}" data-i="${i}" aria-label="Slide ${i + 1}"></button>`,
    )
    .join("");

  dotsWrap.querySelectorAll<HTMLButtonElement>(".hero__dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      if (transitioning) return;
      goTo(Number(dot.dataset.i));
    });
  });
}

function updateDots(): void {
  dotsWrap.querySelectorAll<HTMLButtonElement>(".hero__dot").forEach((d, i) => {
    d.classList.toggle("hero__dot--active", i === heroIndex);
  });
}

function goTo(index: number): void {
  transitioning = true;
  heroIndex = index;
  setHero(heroMovies[heroIndex]);
  updateDots();
  resetTimer();
  setTimeout(() => {
    transitioning = false;
  }, 600);
}

function resetTimer(): void {
  clearInterval(rotateTimer);
  rotateTimer = setInterval(
    () => goTo((heroIndex + 1) % heroMovies.length),
    7000,
  );
}

async function loadSection(
  fetchFn: () => Promise<{ results: Movie[] }>,
  gridId: string,
  count = getHomeSectionCount(),
): Promise<void> {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  showSkeletons(grid, count);
  const data = await fetchFn();
  grid.innerHTML = "";
  renderCards(data.results.slice(0, count), grid);
}

async function init(): Promise<void> {
  const trending = await tmdb.trending();
  heroMovies = trending.results.slice(0, 5);
  const homeSectionCount = getHomeSectionCount();

  if (heroMovies[0].backdrop_path) {
    heroBgPrev.style.backgroundImage = `url(${backdropUrl(heroMovies[0].backdrop_path)})`;
  }

  setHero(heroMovies[0], false);
  buildDots();
  resetTimer();

  const trendingGrid = document.getElementById("trendingGrid");
  if (trendingGrid) {
    trendingGrid.innerHTML = "";
    renderCards(trending.results.slice(0, homeSectionCount), trendingGrid);
  }

  await Promise.all([
    loadSection(tmdb.topRated, "topRatedGrid", homeSectionCount),
    loadSection(tmdb.upcoming, "upcomingGrid", homeSectionCount),
  ]);

  initReveal();
}

await init();
