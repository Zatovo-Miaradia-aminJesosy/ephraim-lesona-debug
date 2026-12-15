/* ==========================================================================
   YFD · PRO — Notifications Toast
   ========================================================================== */

let stackEl = null;

function getStack() {
  if (!stackEl) {
    stackEl = document.getElementById("toast-stack");
  }
  return stackEl;
}

export function showToast(message, { accent = true, duration = 3200 } = {}) {
  const stack = getStack();
  if (!stack) return;

  const toast = document.createElement("div");
  toast.className = `toast${accent ? " is-blue" : ""}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;

  stack.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translate3d(0, 6px, 0)";
    toast.style.transition = "opacity 180ms ease, transform 180ms ease";
    setTimeout(() => toast.remove(), 200);
  }, duration);
}
