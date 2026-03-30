/**
 * i18n.js — Internationalization for Rumbo al 5 Partido
 *
 * tc(text, contentType?) => returns translated text or original (Spanish) if no translation found.
 *
 * Design:
 *   - Default language is "es" (Spanish) — tc() is a no-op passthrough.
 *   - When language is changed, tc() looks up text in the translation dictionary.
 *   - Translations are loaded from separate files (e.g., translations-en.js).
 *   - contentType is optional metadata for organizing translations (not used in lookup).
 *
 * Load order: This file MUST load BEFORE any data-*.js or app-*.js files.
 */

// ── Global i18n State ──────────────────────────────────────────────────────────

window.I18N = {
  currentLang: "es",         // "es" | "en" | "pt"
  defaultLang: "es",
  translations: {},          // { "en": { "Spanish text": "English text", ... }, "pt": { ... } }
  listeners: [],             // callbacks to re-render when language changes
};

// ── tc() — Translate Content ───────────────────────────────────────────────────

/**
 * Translate a string from Spanish to the current language.
 *
 * @param {string} text - The Spanish source text
 * @param {string} [contentType] - Optional: "quiz", "ticket", "brief", "curveball", "ui"
 * @returns {string} Translated text, or original Spanish if no translation found
 */
function tc(text, contentType) {
  // Fast path: if current language is Spanish (default), return as-is
  if (window.I18N.currentLang === window.I18N.defaultLang) {
    return text;
  }

  // If text is not a string, return as-is (safety for numbers, null, etc.)
  if (typeof text !== "string") {
    return text;
  }

  // Look up translation
  var langDict = window.I18N.translations[window.I18N.currentLang];
  if (langDict && langDict[text] !== undefined) {
    return langDict[text];
  }

  // Fallback: return original Spanish text
  return text;
}

// ── Language Management ────────────────────────────────────────────────────────

/**
 * Set the current language and notify listeners.
 * @param {string} lang - "es", "en", or "pt"
 */
function setLanguage(lang) {
  if (window.I18N.currentLang === lang) return;
  window.I18N.currentLang = lang;

  // Update HTML lang attribute
  document.documentElement.lang = lang === "es" ? "es-MX" : lang;

  // Notify all registered listeners (for React re-renders, etc.)
  window.I18N.listeners.forEach(function(cb) {
    try { cb(lang); } catch (e) { console.error("[i18n] Listener error:", e); }
  });
}

/**
 * Get the current language.
 * @returns {string}
 */
function getLanguage() {
  return window.I18N.currentLang;
}

/**
 * Register a callback to be called when language changes.
 * @param {function} callback - function(newLang)
 * @returns {function} unsubscribe function
 */
function onLanguageChange(callback) {
  window.I18N.listeners.push(callback);
  return function() {
    window.I18N.listeners = window.I18N.listeners.filter(function(cb) {
      return cb !== callback;
    });
  };
}

/**
 * Load a translation dictionary for a language.
 * Can be called multiple times to merge translations.
 * @param {string} lang - "en" or "pt"
 * @param {object} dict - { "Spanish text": "Translated text", ... }
 */
function loadTranslations(lang, dict) {
  if (!window.I18N.translations[lang]) {
    window.I18N.translations[lang] = {};
  }
  Object.assign(window.I18N.translations[lang], dict);
}

// ── Make functions globally available ──────────────────────────────────────────

window.tc = tc;
window.setLanguage = setLanguage;
window.getLanguage = getLanguage;
window.onLanguageChange = onLanguageChange;
window.loadTranslations = loadTranslations;
