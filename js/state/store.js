/* ==========================================================================
   YFD · PRO — Store Réactif & Persistance Locale
   ========================================================================== */

import { DEFAULT_SETTINGS } from "../config.js";

const SETTINGS_KEY = "yfd_pro_settings_v1";
const HISTORY_KEY = "yfd_pro_history_v1";

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage plein ou mode privé strict
  }
}

class Store {
  constructor() {
    this.listeners = new Set();
    this.state = {
      settings: { ...DEFAULT_SETTINGS, ...safeRead(SETTINGS_KEY, {}) },
      history: safeRead(HISTORY_KEY, []),
      activeView: "extract",
      isBusy: false,
      currentItem: null
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.state);
  }

  updateSettings(partial) {
    this.state.settings = { ...this.state.settings, ...partial };
    safeWrite(SETTINGS_KEY, this.state.settings);
    this.notify();
  }

  setActiveView(view) {
    this.state.activeView = view;
    this.notify();
  }

  setBusy(flag) {
    this.state.isBusy = flag;
    this.notify();
  }

  setCurrentItem(item) {
    this.state.currentItem = item;
    this.notify();
  }

  addHistory(entry) {
    const filtered = this.state.history.filter((h) => h.url !== entry.url);
    this.state.history = [entry, ...filtered].slice(0, 30);
    safeWrite(HISTORY_KEY, this.state.history);
    this.notify();
  }

  clearHistory() {
    this.state.history = [];
    safeWrite(HISTORY_KEY, []);
    this.notify();
  }
}

export const store = new Store();
