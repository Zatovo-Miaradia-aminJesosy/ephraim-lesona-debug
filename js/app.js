/* ==========================================================================
   YFD · PRO — Contrôleur Principal
   ========================================================================== */

import { isValidHttpUrl } from "./config.js";
import { store } from "./state/store.js";
import { fetchMetadata, processDownload } from "./api/downloader.js";
import { initPWA } from "./pwa.js";
import { initModal } from "./ui/modal.js";
import { showToast } from "./ui/toast.js";
import {
  renderHistory,
  renderPlatformBadge,
  renderQualityPills,
  renderResultCard,
  updateProgressUI
} from "./ui/render.js";

const els = {
  form: document.getElementById("extract-form"),
  urlInput: document.getElementById("url-input"),
  pasteBtn: document.getElementById("paste-btn"),
  clearBtn: document.getElementById("clear-btn"),
  extractBtn: document.getElementById("extract-btn"),
  qualityContainer: document.getElementById("quality-pills"),
  platformBadge: document.getElementById("platform-badge"),
  backendStatus: document.getElementById("backend-status"),
  resultContainer: document.getElementById("result-container"),
  historyList: document.getElementById("history-list"),
  clearHistoryBtn: document.getElementById("clear-history-btn"),
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  apiEndpointInput: document.getElementById("api-endpoint-input"),
  stripMetaCheckbox: document.getElementById("strip-meta-checkbox"),
  saveSettingsBtn: document.getElementById("save-settings-btn"),
  modeButtons: document.querySelectorAll("[data-mode]"),
  navButtons: document.querySelectorAll("[data-view]"),
  viewSections: document.querySelectorAll(".view-section")
};

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", theme === "light" ? "#f8fafc" : "#050507");
  }
}

function syncUI(state) {
  applyTheme(state.settings.theme);

  // Onglets / Vues
  els.viewSections.forEach((sec) => {
    sec.classList.toggle("is-active", sec.id === `view-${state.activeView}`);
  });
  els.navButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === state.activeView);
  });

  // Mode Vidéo / Audio
  els.modeButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.mode === state.settings.mode);
  });

  // Pilules de qualité
  renderQualityPills(els.qualityContainer, state.settings);

  // Statut Backend
  if (els.backendStatus) {
    els.backendStatus.textContent = state.settings.apiEndpoint
      ? `API : ${state.settings.apiEndpoint}`
      : "Mode : Aperçu statique (GitHub / Local)";
  }

  // Champs paramètres
  if (els.apiEndpointInput && document.activeElement !== els.apiEndpointInput) {
    els.apiEndpointInput.value = state.settings.apiEndpoint;
  }
  if (els.stripMetaCheckbox) {
    els.stripMetaCheckbox.checked = state.settings.stripMetadata;
  }

  // Historique
  renderHistory(els.historyList, state.history, (url) => {
    els.urlInput.value = url;
    renderPlatformBadge(els.platformBadge, url);
    store.setActiveView("extract");
    els.urlInput.focus();
  });

  // Bouton extraction
  els.extractBtn.disabled = state.isBusy;
  els.extractBtn.textContent = state.isBusy ? "Extraction…" : "Extraire";
}

async function handleExtract(e) {
  e.preventDefault();
  const url = els.urlInput.value.trim();

  if (!isValidHttpUrl(url)) {
    showToast("Collez une URL valide (http:// ou https://).");
    els.urlInput.focus();
    return;
  }

  store.setBusy(true);
  try {
    const meta = await fetchMetadata(url);
    store.setCurrentItem(meta);
    renderResultCard(els.resultContainer, meta, store.state.settings);

    const { mode, videoQuality, audioQuality, apiEndpoint, stripMetadata } = store.state.settings;
    const quality = mode === "audio" ? audioQuality : videoQuality;

    const result = await processDownload(
      { url, mode, quality, apiEndpoint, stripMetadata },
      (pct, label) => updateProgressUI(pct, label)
    );

    store.addHistory({
      url,
      title: meta.title,
      platform: meta.platform,
      thumbnail: meta.thumbnail,
      formatLabel: mode === "audio" ? quality.toUpperCase() : `${quality}p`,
      date: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    });

    showToast(result.message);
  } catch (err) {
    updateProgressUI(0, `Erreur : ${err.message}`);
    showToast(err.message);
  } finally {
    store.setBusy(false);
  }
}

function bindEvents() {
  els.form.addEventListener("submit", handleExtract);

  els.urlInput.addEventListener("input", () => {
    renderPlatformBadge(els.platformBadge, els.urlInput.value);
  });

  els.pasteBtn.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        els.urlInput.value = text.trim();
        renderPlatformBadge(els.platformBadge, text);
        showToast("Lien collé depuis le presse-papiers.");
      }
    } catch {
      showToast("Accès au presse-papiers bloqué par le navigateur.");
    }
  });

  els.clearBtn.addEventListener("click", () => {
    els.urlInput.value = "";
    renderPlatformBadge(els.platformBadge, "");
    renderResultCard(els.resultContainer, null, store.state.settings);
    els.urlInput.focus();
  });

  els.modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      store.updateSettings({ mode: btn.dataset.mode });
    });
  });

  els.qualityContainer.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-quality]");
    if (!pill) return;
    const key = store.state.settings.mode === "audio" ? "audioQuality" : "videoQuality";
    store.updateSettings({ [key]: pill.dataset.quality });
  });

  els.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      store.setActiveView(btn.dataset.view);
    });
  });

  els.themeToggleBtn.addEventListener("click", () => {
    const next = store.state.settings.theme === "dark" ? "light" : "dark";
    store.updateSettings({ theme: next });
  });

  els.clearHistoryBtn.addEventListener("click", () => {
    store.clearHistory();
    showToast("Historique effacé.");
  });

  els.saveSettingsBtn.addEventListener("click", () => {
    store.updateSettings({
      apiEndpoint: els.apiEndpointInput.value.trim(),
      stripMetadata: els.stripMetaCheckbox.checked
    });
    showToast("Paramètres enregistrés.");
  });
}

// Initialisation
store.subscribe(syncUI);
syncUI(store.state);
bindEvents();
initModal();
initPWA();
