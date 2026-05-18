/* ================================================================
   modules/reconciliation.js
   Conciliación: ejecutar proceso, importar archivo, filtros
   Depende de: core/toast.js, core/loader.js
   ================================================================ */

(function () {
  'use strict';

  /* ── Ejecutar conciliación ── */
  async function runReconciliation(btn) {
    const confirmed = confirm(
      '¿Ejecutar conciliación para hoy?\n\nEsto puede tardar unos segundos.'
    );
    if (!confirmed) return;

    const restore = window.PayAdmin?.loader?.startBtn(btn, 'Ejecutando...');
    window.PayAdmin?.loader?.show('Ejecutando conciliación...');

    try {
      // Real app: await fetch('/api/conciliation/run', { method: 'POST' })
      await new Promise(r => setTimeout(r, 2500));
      window.PayAdmin?.toast?.success('Conciliación completada. Revisa los resultados.');
      // Optionally reload: window.location.reload();
    } catch {
      window.PayAdmin?.toast?.error('Error al ejecutar la conciliación.');
    } finally {
      restore?.();
      window.PayAdmin?.loader?.hide();
    }
  }

  /* ── Importar archivo ── */
  function initFileImport() {
    const input = document.getElementById('paConcilImport');
    if (!input) return;

    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;

      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['csv','xlsx','txt'].includes(ext)) {
        window.PayAdmin?.toast?.error('Formato no válido. Usa CSV, XLSX o TXT.');
        return;
      }

      window.PayAdmin?.loader?.show('Importando archivo...');
      try {
        // Real app: upload via FormData
        await new Promise(r => setTimeout(r, 1500));
        window.PayAdmin?.toast?.success(`Archivo "${file.name}" importado correctamente.`);
      } catch {
        window.PayAdmin?.toast?.error('Error al importar el archivo.');
      } finally {
        window.PayAdmin?.loader?.hide();
        input.value = '';
      }
    });
  }

  /* ── Init ── */
  function init() {
    initFileImport();

    document.getElementById('paConcilRunBtn')?.addEventListener('click', function () {
      runReconciliation(this);
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.reconciliation = { runReconciliation };
})();
