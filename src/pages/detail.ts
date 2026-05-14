import { tmdb, backdropUrl, posterUrl } from "../api/tmdb";
import { renderCards } from "../components/card";
import { initNavbar } from "../components/navbar";
import { formatMoney, formatRuntime, formatYear, getParam, qs } from "../utils";
import type { Movie } from "../types/tmdb";

initNavbar();

const backdrop = qs<HTMLElement>("#detailBackdrop");
const wrap = qs<HTMLElement>("#detailWrap");

function renderDetail(movie: Movie): void {
  document.title = `${movie.title} — MovieVerse`;

  if (movie.backdrop_path) {
    qs<HTMLElement>(".detail-backdrop__img", backdrop).style.backgroundImage =
      `url(${backdropUrl(movie.backdrop_path)})`;
  }

  const rating = movie.vote_average ?? 0;
  const barWidth = ((rating / 10) * 100).toFixed(1);
  const genres = movie.genres ?? [];

  wrap.innerHTML = `
    <div class="detail">
      <div class="detail__poster-wrap">
        <div class="detail__poster">
          ${
            movie.poster_path
              ? `<img src="${posterUrl(movie.poster_path)}" alt="${movie.title}" />`
              : `<div class="card__no-img">No Image</div>`
          }
        </div>
      </div>

      <div class="detail__info">
        <div class="detail__genres">
          ${genres.map((g) => `<span class="genre-tag">${g.name}</span>`).join("")}
        </div>

        <h1 class="detail__title">${movie.title}</h1>

        ${
          movie.tagline ? `<p class="detail__tagline">${movie.tagline}</p>` : ""
        }

        <div class="detail__meta">
          <span>${formatYear(movie.release_date)}</span>
          <span class="detail__meta-sep"></span>
          <span>${formatRuntime(movie.runtime ?? 0)}</span>
          <span class="detail__meta-sep"></span>
          <span>${movie.original_language.toUpperCase()}</span>
        </div>

        <div class="detail__score">
          <span class="detail__score-num">${rating.toFixed(1)}</span>
          <div class="detail__score-right">
            <div class="score-bar">
              <div class="score-bar__fill" style="width:${barWidth}%"></div>
            </div>
            <span class="score-bar__sub">${movie.vote_count.toLocaleString()} votes</span>
          </div>
        </div>

        <p class="detail__overview">${movie.overview || "No overview available."}</p>

        <div class="detail__stats">
          <div class="stat">
            <p class="stat__label">Status</p>
            <p class="stat__value">${movie.status ?? "N/A"}</p>
          </div>
          <div class="stat">
            <p class="stat__label">Budget</p>
            <p class="stat__value">${formatMoney(movie.budget ?? 0)}</p>
          </div>
          <div class="stat">
            <p class="stat__label">Revenue</p>
            <p class="stat__value">${formatMoney(movie.revenue ?? 0)}</p>
          </div>
          <div class="stat">
            <p class="stat__label">Popularity</p>
            <p class="stat__value">${movie.vote_count.toLocaleString()}</p>
          </div>
        </div>

        <div class="detail__actions">
          <a href="/movies.html" class="btn btn--ghost">← Back</a>
          ${
            movie.homepage
              ? `<a href="${movie.homepage}" target="_blank" rel="noopener" class="btn btn--primary">Official Site ↗</a>`
              : ""
          }
        </div>
      </div>
    </div>
  `;
}

async function init(): Promise<void> {
  const id = getParam("id");
  if (!id) {
    wrap.innerHTML = `<p style="color:var(--text-3);text-align:center;padding:80px">No movie ID provided.</p>`;
    return;
  }

  const [movie, similar] = await Promise.all([
    tmdb.detail(Number(id)),
    tmdb.similar(Number(id)),
  ]);

  renderDetail(movie);

  const similarSection = document.getElementById("similarSection");
  const similarGrid = document.getElementById("similarGrid");

  if (similar.results.length > 0 && similarSection && similarGrid) {
    similarSection.hidden = false;
    renderCards(similar.results.slice(0, 8), similarGrid);
  }
}

await init();
