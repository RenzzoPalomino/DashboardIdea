/* ================================================================
   core/toast.js
   Sistema de notificaciones Toast
   ================================================================ */

(function () {
  'use strict';

  const DEFAULTS = {
    duration:  3800,
    position:  'bottom-right',   // future: 'top-right', 'top-center'
  };

  /**
   * Show a toast notification.
   * @param {string}  message
   * @param {'info'|'success'|'error'|'warning'} type
   * @param {number}  duration   ms, 0 = persistent
   */
  function show(message, type = 'info', duration = DEFAULTS.duration) {
    const container = document.getElementById('paToastContainer');
    if (!container) return null;

    const toast = document.createElement('div');
    toast.className = `pa-toast pa-toast--${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');

    const iconSvg = getIcon(type);
    toast.innerHTML = `
      <span class="pa-toast__icon" aria-hidden="true">${iconSvg}</span>
      <span class="pa-toast__msg">${escapeHtml(message)}</span>
      <button class="pa-toast__close" aria-label="Cerrar notificación">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>`;

    container.appendChild(toast);

    // Close button
    toast.querySelector('.pa-toast__close')?.addEventListener('click', () => dismiss(toast));

    // Auto-dismiss
    let timer = null;
    if (duration > 0) {
      timer = setTimeout(() => dismiss(toast), duration);
    }

    // Pause on hover
    toast.addEventListener('mouseenter', () => { if (timer) clearTimeout(timer); });
    toast.addEventListener('mouseleave', () => {
      if (duration > 0) {
        timer = setTimeout(() => dismiss(toast), duration / 2);
      }
    });

    return toast;
  }

  function dismiss(toast) {
    if (!toast || !toast.isConnected) return;
    toast.classList.add('is-hiding');
    setTimeout(() => toast.remove(), 320);
  }

  function dismissAll() {
    document.querySelectorAll('.pa-toast').forEach(dismiss);
  }

  function getIcon(type) {
    const icons = {
      success: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      error:   '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg>',
      warning: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/></svg>',
      info:    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    };
    return icons[type] || icons.info;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // Shorthand helpers
  const success = (msg, dur) => show(msg, 'success', dur);
  const error   = (msg, dur) => show(msg, 'error',   dur);
  const warning = (msg, dur) => show(msg, 'warning', dur);
  const info    = (msg, dur) => show(msg, 'info',    dur);

  // Public API
  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.toast = { show, dismiss, dismissAll, success, error, warning, info };
})();
