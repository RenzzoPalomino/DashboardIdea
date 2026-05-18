/* ================================================================
   modules/settings.js
   Configuración: ambiente sandbox/producción, credenciales,
   toggle visibilidad, copiar al portapapeles, logo upload preview
   Depende de: core/toast.js
   ================================================================ */

(function () {
  'use strict';

  const ENV_KEY = 'pa_environment';

  /* ────────────────────────────────────────────────────────────────
     ENVIRONMENT TOGGLE
     ──────────────────────────────────────────────────────────────── */
  function setEnvironment(env) {
    const isSandbox    = env === 'sandbox';
    const btnSandbox   = document.getElementById('paBtnSandbox');
    const btnProd      = document.getElementById('paBtnProduction');
    const warning      = document.getElementById('paEnvWarning');
    const envBadge     = document.getElementById('paEnvBadge');
    const envLabel     = document.getElementById('paEnvLabel');
    const envDot       = document.getElementById('paEnvDot');

    // Buttons
    btnSandbox?.classList.toggle('is-active', isSandbox);
    btnProd?.classList.toggle('is-active', !isSandbox);

    // Warning
    warning?.classList.toggle('pa-hidden', isSandbox);

    // Sidebar badge
    envBadge?.classList.toggle('is-production', !isSandbox);
    if (envLabel) envLabel.textContent = isSandbox ? 'Sandbox' : 'Producción';
    if (envDot)   envDot.title         = isSandbox ? 'Sandbox activo' : 'Producción activa';

    // Persist
    localStorage.setItem(ENV_KEY, env);

    // Toast
    const msg = isSandbox
      ? 'Cambiado a modo Sandbox'
      : '⚠️ Cambiado a Producción — los pagos son reales';
    window.PayAdmin?.toast?.show(msg, isSandbox ? 'info' : 'warning');
  }

  function restoreEnvironment() {
    const stored = localStorage.getItem(ENV_KEY) || 'sandbox';
    setEnvironment(stored);
  }

  function bindEnvButtons() {
    document.getElementById('paBtnSandbox')?.addEventListener('click', () => setEnvironment('sandbox'));
    document.getElementById('paBtnProduction')?.addEventListener('click', () => {
      // Confirmation before switching to production
      if (!document.getElementById('paEnvWarning')?.classList.contains('pa-hidden')) {
        // Already in production
        return;
      }
      const confirmed = confirm(
        '¿Estás seguro de cambiar a PRODUCCIÓN?\n\nEn este modo los pagos son reales y afectan a clientes reales.'
      );
      if (confirmed) setEnvironment('production');
    });
  }

  /* ────────────────────────────────────────────────────────────────
     CREDENTIAL VISIBILITY TOGGLE
     ──────────────────────────────────────────────────────────────── */
  let credentialsVisible = false;

  function toggleCredentials() {
    credentialsVisible = !credentialsVisible;
    document.querySelectorAll('[data-pa-credential]').forEach(input => {
      input.type = credentialsVisible ? 'text' : 'password';
    });

    const btn = document.getElementById('paToggleCredentials');
    if (btn) {
      btn.innerHTML = credentialsVisible
        ? `<i data-lucide="eye-off" style="width:14px;height:14px;"></i> Ocultar`
        : `<i data-lucide="eye" style="width:14px;height:14px;"></i> Mostrar`;
      if (window.lucide) window.lucide.createIcons();
    }
  }

  /* ────────────────────────────────────────────────────────────────
     COPY TO CLIPBOARD
     ──────────────────────────────────────────────────────────────── */
  async function copyCredential(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const value = input.value;

    try {
      await navigator.clipboard.writeText(value);
      window.PayAdmin?.toast?.success('Copiado al portapapeles');
    } catch {
      // Fallback for HTTP or older browsers
      input.type = 'text';
      input.select();
      document.execCommand('copy');
      input.type = credentialsVisible ? 'text' : 'password';
      input.blur();
      window.PayAdmin?.toast?.success('Copiado al portapapeles');
    }
  }

  /* ────────────────────────────────────────────────────────────────
     LOGO UPLOAD PREVIEW
     ──────────────────────────────────────────────────────────────── */
  function initLogoUpload() {
    const input   = document.getElementById('paLogoInput');
    const preview = document.getElementById('paLogoPreview');
    if (!input || !preview) return;

    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        window.PayAdmin?.toast?.error('El archivo debe ser una imagen (PNG, JPG).');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        window.PayAdmin?.toast?.error('El tamaño máximo es 2 MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = e => {
        preview.innerHTML = `<img src="${e.target.result}" alt="Logo" style="width:100%;height:100%;object-fit:contain;border-radius:8px;">`;
      };
      reader.readAsDataURL(file);
    });

    // Drag & drop
    const dropzone = document.getElementById('paLogoDropzone');
    if (!dropzone) return;

    ['dragenter','dragover'].forEach(ev => {
      dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add('pa-logo-upload--drag'); });
    });
    ['dragleave','drop'].forEach(ev => {
      dropzone.addEventListener(ev, () => dropzone.classList.remove('pa-logo-upload--drag'));
    });
    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (file) { input.files = e.dataTransfer.files; input.dispatchEvent(new Event('change')); }
    });
  }

  /* ────────────────────────────────────────────────────────────────
     ROTATE API KEY
     ──────────────────────────────────────────────────────────────── */
  async function rotateApiKey(btn) {
    const confirmed = confirm('¿Estás seguro? La clave actual dejará de funcionar inmediatamente.');
    if (!confirmed) return;

    const restore = window.PayAdmin?.loader?.startBtn(btn, 'Rotando...');
    try {
      // Real app: await fetch('/api/settings/rotate-key', { method: 'POST' })
      await new Promise(r => setTimeout(r, 1500));
      window.PayAdmin?.toast?.success('Clave API rotada exitosamente. Actualiza tu integración.');
    } catch {
      window.PayAdmin?.toast?.error('Error al rotar la clave API.');
    } finally {
      restore?.();
    }
  }

  /* ── Init ── */
  function init() {
    restoreEnvironment();
    bindEnvButtons();
    initLogoUpload();

    document.getElementById('paToggleCredentials')?.addEventListener('click', toggleCredentials);

    // Bind all copy buttons
    document.querySelectorAll('[data-pa-copy]').forEach(btn => {
      btn.addEventListener('click', () => copyCredential(btn.dataset.paCopy));
    });

    // Bind rotate buttons
    document.querySelectorAll('[data-pa-rotate-key]').forEach(btn => {
      btn.addEventListener('click', () => rotateApiKey(btn));
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.settings = { setEnvironment, copyCredential, rotateApiKey };
})();
