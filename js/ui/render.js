/* ==========================================================================
   YFD · PRO — Rendu DOM Optimisé
   ========================================================================== */

import { AUDIO_QUALITIES, VIDEO_QUALITIES, detectPlatform } from "../config.js";

export function renderQualityPills(container, settings) {
  const list = settings.mode === "audio" ? AUDIO_QUALITIES : VIDEO_QUALITIES;
  const activeId = settings.mode === "audio" ? settings.audioQuality : settings.videoQuality;

  const frag = document.createDocumentFragment();
  for (const q of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `q-pill${q.id === activeId ? " is-active" : ""}`;
    btn.dataset.quality = q.id;
    btn.title = q.detail;
    btn.textContent = q.label;
    frag.appendChild(btn);
  }
  container.replaceChildren(frag);
}

export function renderPlatformBadge(badgeEl, url) {
  const platform = detectPlatform(url);
  if (platform) {
    badgeEl.textContent = `${platform.name} détecté`;
    badgeEl.classList.add("is-detected");
  } else if (url.trim().length > 0) {
    badgeEl.textContent = "Source Web";
    badgeEl.classList.remove("is-detected");
  } else {
    badgeEl.textContent = "En attente d'un lien";
    badgeEl.classList.remove("is-detected");
  }
}

export function renderResultCard(container, item, settings) {
  if (!item) {
    container.innerHTML = "";
    container.hidden = true;
    return;
  }

  const qualityLabel = settings.mode === "audio"
    ? settings.audioQuality.toUpperCase()
    : `${settings.videoQuality}p`;

  container.hidden = false;
  container.innerHTML = `
    <article class="result-card anim-fade-up">
      <div class="result-grid">
        <div class="thumb-wrap">
          <img src="${escapeHtml(item.thumbnail)}" alt="Miniature vidéo" loading="lazy" />
          <span class="thumb-badge">${escapeHtml(item.duration || "HD")}</span>
        </div>
        <div class="result-meta">
          <div>
            <h2 class="result-title">${escapeHtml(item.title)}</h2>
            <p class="result-author">${escapeHtml(item.author)} · ${escapeHtml(item.platform)}</p>
          </div>
          <div class="result-specs">
            <span class="spec-tag">${settings.mode === "audio" ? "AUDIO" : "VIDÉO"}</span>
            <span class="spec-tag">${escapeHtml(qualityLabel)}</span>
            <span class="spec-tag">${settings.stripMetadata ? "Sans métadonnées" : "Métadonnées conservées"}</span>
          </div>
        </div>
      </div>
      <div class="progress-block">
        <div class="progress-head">
          <span id="progress-label">Initialisation…</span>
          <span id="progress-pct" class="mono">0%</span>
        </div>
        <div class="progress-track">
          <div id="progress-fill" class="progress-fill"></div>
        </div>
      </div>
    </article>
  `;
}

export function updateProgressUI(pct, label) {
  const fill = document.getElementById("progress-fill");
  const pctEl = document.getElementById("progress-pct");
  const labelEl = document.getElementById("progress-label");
  if (fill) fill.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (labelEl && label) labelEl.textContent = label;
}

export function renderHistory(container, history, onSelectUrl) {
  if (!history.length) {
    container.innerHTML = `
      <div class="empty-state">
        Aucun téléchargement récent. Vos extractions apparaîtront ici automatiquement.
      </div>
    `;
    return;
  }

  const frag = document.createDocumentFragment();
  for (const entry of history) {
    const row = document.createElement("div");
    row.className = "history-item";
    row.innerHTML = `
      <img class="history-thumb" src="${escapeHtml(entry.thumbnail)}" alt="" loading="lazy" />
      <div class="history-info">
        <div class="history-title">${escapeHtml(entry.title)}</div>
        <div class="history-sub mono">${escapeHtml(entry.platform)} · ${escapeHtml(entry.formatLabel)} · ${escapeHtml(entry.date)}</div>
      </div>
      <button type="button" class="btn-secondary" data-reuse-url="${escapeHtml(entry.url)}">Recharger</button>
    `;
    row.querySelector("[data-reuse-url]").addEventListener("click", () => onSelectUrl(entry.url));
    frag.appendChild(row);
  }
  container.replaceChildren(frag);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
