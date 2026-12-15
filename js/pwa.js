/* ==========================================================================
   YFD · PRO — Gestion PWA & Installation Android
   ========================================================================== */

import { openInstallModal } from "./ui/modal.js";
import { showToast } from "./ui/toast.js";

let deferredPrompt = null;

export function initPWA() {
  const installBtn = document.getElementById("install-btn");

  // Enregistrement du Service Worker avec chemin relatif (compatible GitHub Pages + Local)
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .catch(() => {
          // Échec silencieux si ouvert via file:// au lieu d'un serveur HTTP
        });
    });
  }

  // Capture du prompt natif Android / Chrome
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (installBtn) {
      installBtn.hidden = false;
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
    showToast("YFD · PRO installé comme application !");
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (outcome === "accepted") {
          installBtn.hidden = true;
        }
      } else {
        openInstallModal();
      }
    });
  }
}
