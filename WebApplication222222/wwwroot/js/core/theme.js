/* ================================================================
   core/theme.js
   Dark / Light mode toggle, persisted in localStorage
   ================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY  = 'pa_theme';
  const DARK_VALUE   = 'dark';
  const LIGHT_VALUE  = 'light';

  function getPreferred() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK_VALUE : LIGHT_VALUE;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);

    // Update toggle button icon
    const btn = document.getElementById('paThemeToggle');
    if (!btn) return;

    const isDark = theme === DARK_VALUE;
    btn.setAttribute('title', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    btn.setAttribute('aria-label', btn.getAttribute('title'));

    // Swap icon
    btn.innerHTML = isDark
      ? '<i data-lucide="sun" style="width:18px;height:18px;"></i>'
      : '<i data-lucide="moon" style="width:18px;height:18px;"></i>';

    if (window.lucide) window.lucide.createIcons();
  }

  function toggle() {
    const current = document.documentElement.getAttribute('data-theme') || LIGHT_VALUE;
    applyTheme(current === DARK_VALUE ? LIGHT_VALUE : DARK_VALUE);
  }

  function init() {
    // Apply immediately (before DOMContentLoaded to avoid flash)
    applyTheme(getPreferred());

    document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('paThemeToggle')?.addEventListener('click', toggle);

      // Listen for system preference changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(e.matches ? DARK_VALUE : LIGHT_VALUE);
        }
      });
    });
  }

  init();

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.theme = { toggle, apply: applyTheme, get: getPreferred };
})();
