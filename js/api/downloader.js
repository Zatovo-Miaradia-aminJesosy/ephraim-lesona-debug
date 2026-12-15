/* ==========================================================================
   YFD · PRO — Moteur d'Extraction & Téléchargement Hybride
   ========================================================================== */

import { detectPlatform, isValidHttpUrl } from "../config.js";

/**
 * Récupère les métadonnées publiques via noembed (CORS-friendly) pour un aperçu réel.
 */
export async function fetchMetadata(url) {
  const platform = detectPlatform(url);
  const fallback = {
    url,
    platform: platform ? platform.name : "Web Média",
    platformId: platform ? platform.id : "web",
    title: extractFallbackTitle(url),
    author: platform ? platform.name : "Source externe",
    thumbnail: "./assets/img/og-preview.png",
    duration: "HD"
  };

  if (platform?.id === "direct") {
    return {
      ...fallback,
      title: url.split("/").pop().split("?")[0] || "Fichier média",
      author: "Flux direct",
      duration: "DIRECT"
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`, {
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) return fallback;
    const data = await res.json();
    if (data.error) return fallback;

    return {
      ...fallback,
      title: data.title || fallback.title,
      author: data.author_name || data.provider_name || fallback.author,
      thumbnail: data.thumbnail_url || fallback.thumbnail
    };
  } catch {
    return fallback;
  }
}

function extractFallbackTitle(url) {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")} — Média prêt`;
  } catch {
    return "Média prêt à l'extraction";
  }
}

/**
 * Exécute le téléchargement via :
 * 1) Lien direct (.mp4/.mp3...)
 * 2) Endpoint API configuré (serveur local yt-dlp ou instance Cobalt)
 * 3) Mode Aperçu Studio (si hébergé en statique sur GitHub Pages sans backend)
 */
export async function processDownload({ url, mode, quality, apiEndpoint, stripMetadata }, onProgress) {
  if (!isValidHttpUrl(url)) {
    throw new Error("URL invalide. Veuillez coller un lien commençant par http:// ou https://");
  }

  const platform = detectPlatform(url);

  // Cas 1 : Lien média direct
  if (platform?.id === "direct") {
    onProgress(35, "Connexion au flux direct…");
    triggerBrowserDownload(url, url.split("/").pop().split("?")[0] || "media");
    onProgress(100, "Téléchargement lancé dans le navigateur");
    return { status: "direct", message: "Téléchargement direct démarré." };
  }

  // Cas 2 : Backend configuré (Local server.py ou API Cobalt)
  const endpoint = (apiEndpoint || "").trim().replace(/\/+$/, "");
  if (endpoint) {
    onProgress(20, "Envoi vers le serveur d'extraction…");
    const payload = {
      url,
      downloadMode: mode === "audio" ? "audio" : "auto",
      videoQuality: mode === "video" ? quality : "1080",
      audioFormat: mode === "audio" ? quality : "mp3",
      disableMetadata: Boolean(stripMetadata)
    };

    const res = await fetch(`${endpoint}/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`Le serveur API a répondu avec le code ${res.status}.`);
    }

    onProgress(70, "Génération du flux média…");
    const data = await res.json();

    if (data.url) {
      onProgress(100, "Prêt ! Lancement du téléchargement");
      triggerBrowserDownload(data.url, data.filename || `yfd-pro-${Date.now()}`);
      return { status: "api", message: "Fichier extrait via votre serveur." };
    }

    throw new Error(data.text || data.error?.code || "Réponse API inattendue.");
  }

  // Cas 3 : Mode Aperçu Statique (GitHub Pages sans backend)
  await simulateSmoothProgress(onProgress);
  return {
    status: "demo",
    message: "Aperçu prêt. Ajoutez un serveur local ou une API Cobalt dans Réglages pour télécharger le fichier binaire."
  };
}

function triggerBrowserDownload(href, filename) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function simulateSmoothProgress(onProgress) {
  return new Promise((resolve) => {
    const start = performance.now();
    const duration = 1100;

    function tick(now) {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Courbe easeOutCubic
      const eased = 1 - Math.pow(1 - ratio, 3);
      const pct = Math.round(eased * 100);
      const label =
        pct < 35
          ? "Analyse du flux…"
          : pct < 80
          ? "Préparation du conteneur…"
          : "Aperçu prêt (mode statique)";
      onProgress(pct, label);

      if (ratio < 1) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(tick);
  });
}
