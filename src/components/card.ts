import { posterUrl } from "../api/tmdb";
import type { Movie } from "../types/tmdb";
import { formatRating, formatYear } from "../utils";

const starSvg = `<svg viewBox="0 0 12 12"><path d="M6 1l1.5 3 3.5.5-2.5 2.5.5 3.5L6 9l-3 1.5.5-3.5L1 4.5l3.5-.5z"/></svg>`;

export function createCard(movie: Movie, delay = 0): HTMLAnchorElement {
  const card = document.createElement("a");
  card.className = "card";
  card.href = `/detail.html?id=${movie.id}`;
  card.style.animationDelay = `${delay}ms`;
  card.setAttribute("aria-label", `${movie.title} (${formatYear(movie.release_date)})`);

  const rating = formatRating(movie.vote_average);
  const year   = formatYear(movie.release_date);

  card.innerHTML = `
    <div class="card__poster">
      ${movie.poster_path
        ? `<img src="${posterUrl(movie.poster_path)}" alt="" loading="lazy" decoding="async" />`
        : `<div class="card__no-img">No Image</div>`}
      <span class="card__badge">${starSvg} ${rating}</span>
      <div class="card__overlay">
        <p class="card__overlay-title">${movie.title}</p>
        <span class="card__overlay-btn">View Details</span>
      </div>
    </div>
    <div class="card__body">
      <p class="card__title">${movie.title}</p>
      <div class="card__footer">
        <span class="card__year">${year}</span>
        <span class="card__rating-small">${starSvg} ${rating}</span>
      </div>
    </div>
  `;

  return card;
}

export function renderCards(movies: Movie[], container: HTMLElement, baseDelay = 0): void {
  movies.forEach((m, i) => container.appendChild(createCard(m, baseDelay + i * 35)));
}

export function showSkeletons(container: HTMLElement, count = 8): void {
  container.innerHTML = Array.from({ length: count }, () => `<div class="skeleton"></div>`).join("");
}
