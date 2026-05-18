/* ================================================================
   payadmin.js
   Entry point — inicializa íconos Lucide y expone namespace global.

   Orden de carga recomendado en _Layout.cshtml:
     1. payadmin.js            ← este archivo (siempre)
     2. core/theme.js          ← siempre (evitar flash)
     3. core/loader.js         ← siempre
     4. core/toast.js          ← siempre
     5. core/layout.js         ← siempre
     6. core/topbar.js         ← siempre
     7. modules/[page].js      ← solo en la vista que lo necesita
                                  (vía @section Scripts en cada vista)
   ================================================================ */

(function () {
  'use strict';

  /* ── Global namespace ── */
  window.PayAdmin = window.PayAdmin || {};

  /* ── Init Lucide icons ──
     Called once on DOMContentLoaded and re-called by any module
     that dynamically injects icon markup.
  */
  function initIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    } else {
      console.warn('[PayAdmin] Lucide Icons no encontrado. Asegúrate de cargar lucide.min.js antes de payadmin.js');
    }
  }

  /* ── Set current year in footer ── */
  function setFooterYear() {
    const el = document.getElementById('paFooterYear');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ── Inject Tailwind config (must run before Tailwind CDN parses) ──
     If using Tailwind CDN, this config must be a <script> BEFORE the CDN tag.
     Kept here as reference; the actual script goes in _Layout.cshtml.
  */
  // Tailwind config is declared inline in _Layout.cshtml

  /* ── Accessible focus trap helper (used by modal) ── */
  function trapFocus(container) {
    const focusable = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return () => {};

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    function handler(e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    }

    container.addEventListener('keydown', handler);
    first.focus();
    return () => container.removeEventListener('keydown', handler);
  }

  /* ── Format helpers (available globally) ── */
  const format = {
    currency(amount, currency = 'PEN') {
      return new Intl.NumberFormat('es-PE', {
        style: 'currency', currency, minimumFractionDigits: 2,
      }).format(amount);
    },
    number(n) {
      return new Intl.NumberFormat('es-PE').format(n);
    },
    date(dateStr, opts = {}) {
      const d = new Date(dateStr);
      return d.toLocaleDateString('es-PE', {
        day: '2-digit', month: '2-digit', year: 'numeric', ...opts,
      });
    },
    dateTime(dateStr) {
      return format.date(dateStr) + ' ' +
        new Date(dateStr).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    },
  };

  /* ── DOMContentLoaded bootstrap ── */
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setFooterYear();
  });

  /* ── Public API ── */
  window.PayAdmin.utils  = { trapFocus, format };
  window.PayAdmin.format = format;       // shorthand
  window.PayAdmin.initIcons = initIcons;

})();
