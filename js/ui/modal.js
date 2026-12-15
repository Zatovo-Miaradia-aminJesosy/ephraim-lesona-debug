/* ==========================================================================
   YFD · PRO — Contrôleur Modale (Installation Android PWA)
   ========================================================================== */

export function initModal() {
  const backdrop = document.getElementById("install-modal");
  const closeBtn = document.getElementById("modal-close-btn");

  if (!backdrop || !closeBtn) return;

  const close = () => {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  };

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
      close();
    }
  });
}

export function openInstallModal() {
  const backdrop = document.getElementById("install-modal");
  if (!backdrop) return;
  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
}
