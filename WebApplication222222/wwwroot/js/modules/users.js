/* ================================================================
   modules/users.js
   Usuarios: activar/desactivar, invitar, buscar client-side
   Depende de: core/toast.js, core/loader.js
   ================================================================ */

(function () {
  'use strict';

  /* ── Toggle user status ── */
  async function toggleStatus(btn, userName, currentStatus) {
    const newStatus  = currentStatus === 'activo' ? 'desactivar' : 'activar';
    const confirmed  = confirm(`¿${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)} a ${userName}?`);
    if (!confirmed) return;

    const restore = window.PayAdmin?.loader?.startBtn(btn);
    try {
      // Real app: await fetch(`/api/users/${userId}/toggle`, { method: 'POST' })
      await new Promise(r => setTimeout(r, 1000));
      window.PayAdmin?.toast?.success(
        `Usuario ${userName} ${newStatus === 'activar' ? 'activado' : 'desactivado'} correctamente.`
      );
      // Optionally reload: window.location.reload();
    } catch {
      window.PayAdmin?.toast?.error('Error al cambiar el estado del usuario.');
    } finally {
      restore?.();
    }
  }

  /* ── Client-side search ── */
  function initSearch() {
    const input = document.querySelector('[placeholder="Buscar usuario..."]');
    const rows  = document.querySelectorAll('.pa-table tbody tr');
    if (!input || !rows.length) return;

    input.addEventListener('input', () => {
      const q = input.value.toLowerCase().trim();
      rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = !q || text.includes(q) ? '' : 'none';
      });
    });
  }

  /* ── Invite user modal (placeholder) ── */
  function bindInviteBtn() {
    document.querySelector('[aria-label="Invitar usuario"], [title="Invitar usuario"]')
      ?.addEventListener('click', () => {
        // Real app: open invite modal
        window.PayAdmin?.toast?.info('Funcionalidad de invitación próximamente.');
      });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSearch();
    bindInviteBtn();
  });

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.users = { toggleStatus };
})();
