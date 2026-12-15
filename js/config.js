/* ==========================================================================
   YFD · PRO — Configuration & Détection de Plateformes
   ========================================================================== */

export const APP_VERSION = "1.0.0";

export const VIDEO_QUALITIES = [
  { id: "2160", label: "4K", detail: "2160p · MP4" },
  { id: "1080", label: "1080p", detail: "FHD 60fps" },
  { id: "720", label: "720p", detail: "HD" },
  { id: "480", label: "480p", detail: "SD Léger" }
];

export const AUDIO_QUALITIES = [
  { id: "320", label: "MP3 320k", detail: "Haute qualité" },
  { id: "flac", label: "FLAC", detail: "Lossless" },
  { id: "opus", label: "OPUS", detail: "Web Ultra" },
  { id: "m4a", label: "M4A", detail: "AAC Apple/Android" }
];

export const PLATFORMS = [
  { id: "youtube", name: "YouTube", regex: /(?:youtube\.com|youtu\.be)/i },
  { id: "tiktok", name: "TikTok", regex: /tiktok\.com/i },
  { id: "instagram", name: "Instagram", regex: /instagram\.com/i },
  { id: "twitter", name: "X / Twitter", regex: /(?:twitter\.com|x\.com)/i },
  { id: "vimeo", name: "Vimeo", regex: /vimeo\.com/i },
  { id: "soundcloud", name: "SoundCloud", regex: /soundcloud\.com/i },
  { id: "direct", name: "Média Direct", regex: /\.(mp4|webm|mp3|m4a|wav|ogg)(\?.*)?$/i }
];

export const DEFAULT_SETTINGS = {
  theme: "dark",
  mode: "video",
  videoQuality: "1080",
  audioQuality: "320",
  apiEndpoint: "", // Ex: http://localhost:8787 ou instance Cobalt compatible
  stripMetadata: true
};

export function detectPlatform(url) {
  if (!url || typeof url !== "string") return null;
  for (const p of PLATFORMS) {
    if (p.regex.test(url)) return p;
  }
  return null;
}

export function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
