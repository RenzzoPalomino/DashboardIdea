/* ================================================================
   core/loader.js
   Global loading overlay + inline button spinners
   ================================================================ */

(function () {
  'use strict';

  let activeCount = 0;

  /* ── Global overlay ── */
  function show(message = 'Procesando...') {
    activeCount++;
    const overlay = document.getElementById('paLoader');
    if (!overlay) return;
    const textEl = overlay.querySelector('.pa-loader-text');
    if (textEl) textEl.textContent = message;
    overlay.classList.remove('is-hidden');
  }

  function hide() {
    activeCount = Math.max(0, activeCount - 1);
    if (activeCount === 0) {
      document.getElementById('paLoader')?.classList.add('is-hidden');
    }
  }

  function forceHide() {
    activeCount = 0;
    document.getElementById('paLoader')?.classList.add('is-hidden');
  }

  /* ── Button inline spinner ──
     Usage:
       const restore = PayAdmin.loader.startBtn(myBtn);
       await doWork();
       restore();
  */
  function startBtn(btn, loadingText = '') {
    if (!btn) return () => {};
    const original = btn.innerHTML;
    const originalDisabled = btn.disabled;

    const spinnerHtml = `
      <span class="pa-spinner pa-spinner--sm" style="border-top-color:#fff;flex-shrink:0;"></span>
      ${loadingText ? `<span>${escapeHtml(loadingText)}</span>` : ''}`;

    btn.innerHTML = spinnerHtml;
    btn.disabled = true;
    btn.style.minWidth = btn.offsetWidth + 'px'; // prevent layout shift

    return function restore() {
      btn.innerHTML = original;
      btn.disabled = originalDisabled;
      btn.style.minWidth = '';
      // Re-init lucide icons if needed
      if (window.lucide) window.lucide.createIcons();
    };
  }

  /* ── Promise wrapper: auto show/hide around async fn ── */
  async function wrap(asyncFn, message) {
    show(message);
    try {
      return await asyncFn();
    } finally {
      hide();
    }
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  }

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.loader = { show, hide, forceHide, startBtn, wrap };
})();
