/* ================================================================
   core/topbar.js
   Topbar: búsqueda global, dropdown notificaciones, menú usuario
   ================================================================ */

(function () {
  'use strict';

  /* ────────────────────────────────────────────────────────────────
     GLOBAL SEARCH
     ──────────────────────────────────────────────────────────────── */
  function initSearch() {
    const input = document.getElementById('paGlobalSearch');
    if (!input) return;

    let debounceTimer;

    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const q = input.value.trim();
        if (q.length < 2) {
          closeSearchResults();
          return;
        }
        // Emit custom event for page-level modules to handle
        document.dispatchEvent(new CustomEvent('pa:search', { detail: { query: q } }));
      }, 300);
    });

    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { input.value = ''; closeSearchResults(); }
      if (e.key === 'Enter')  {
        const q = input.value.trim();
        if (q) document.dispatchEvent(new CustomEvent('pa:search:submit', { detail: { query: q } }));
      }
    });

    // Close results on outside click
    document.addEventListener('click', e => {
      if (!e.target.closest('#paGlobalSearch') && !e.target.closest('#paSearchResults')) {
        closeSearchResults();
      }
    });
  }

  function closeSearchResults() {
    document.getElementById('paSearchResults')?.classList.add('pa-hidden');
  }

  /* ────────────────────────────────────────────────────────────────
     NOTIFICATIONS DROPDOWN
     ──────────────────────────────────────────────────────────────── */
  function initNotifications() {
    const btn      = document.getElementById('paNotifBtn');
    const dropdown = document.getElementById('paNotifDropdown');
    if (!btn || !dropdown) return;

    btn.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = !dropdown.classList.contains('pa-hidden');
      closeAllDropdowns();
      if (!isOpen) dropdown.classList.remove('pa-hidden');
    });

    document.addEventListener('click', () => closeAllDropdowns());
    dropdown.addEventListener('click', e => e.stopPropagation());
  }

  /* ────────────────────────────────────────────────────────────────
     USER MENU DROPDOWN
     ──────────────────────────────────────────────────────────────── */
  function initUserMenu() {
    const chip     = document.getElementById('paUserChip');
    const dropdown = document.getElementById('paUserMenu');
    if (!chip || !dropdown) return;

    chip.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = !dropdown.classList.contains('pa-hidden');
      closeAllDropdowns();
      if (!isOpen) dropdown.classList.remove('pa-hidden');
    });

    document.addEventListener('click', () => closeAllDropdowns());
    dropdown.addEventListener('click', e => e.stopPropagation());
  }

  function closeAllDropdowns() {
    document.querySelectorAll('[data-pa-dropdown]').forEach(d => d.classList.add('pa-hidden'));
  }

  /* ────────────────────────────────────────────────────────────────
     BREADCRUMB — auto-set from data attribute on main content
     ──────────────────────────────────────────────────────────────── */
  function initBreadcrumb() {
    const el = document.getElementById('paBreadcrumbCurrent');
    if (!el) return;
    const pageTitle = document.querySelector('[data-page-title]')?.dataset.pageTitle;
    if (pageTitle) el.textContent = pageTitle;
  }

  /* ── Init ── */
  document.addEventListener('DOMContentLoaded', () => {
    initSearch();
    initNotifications();
    initUserMenu();
    initBreadcrumb();
  });

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.topbar = { closeAllDropdowns };
})();
