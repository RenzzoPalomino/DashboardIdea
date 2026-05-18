/* ================================================================
   modules/transactions.js
   Transacciones: filtros client-side, modal detalle, retry, voucher
   Depende de: core/toast.js, core/loader.js
   ================================================================ */

(function () {
  'use strict';

  /* ────────────────────────────────────────────────────────────────
     MODAL DE DETALLE
     ──────────────────────────────────────────────────────────────── */

  /** Open the payment detail modal.
   *  @param {string} txId   — operation code, used for server fetch
   *  @param {object} [data] — optional pre-loaded data (for static/preview)
   */
  async function openModal(txId, data) {
    const modal = document.getElementById('paPaymentModal');
    if (!modal) return;

    if (data) {
      populateModal(data);
    } else {
      // In production: fetch from server
      try {
        window.PayAdmin?.loader?.show('Cargando detalle...');
        const res  = await fetch(`/Transacciones/Detail/${encodeURIComponent(txId)}?format=json`);
        const json = await res.json();
        populateModal(json);
      } catch (err) {
        window.PayAdmin?.toast?.error('Error al cargar el detalle de la transacción.');
        window.PayAdmin?.loader?.hide();
        return;
      } finally {
        window.PayAdmin?.loader?.hide();
      }
    }

    modal.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    if (window.lucide) window.lucide.createIcons();
  }

  function closeModal() {
    const modal = document.getElementById('paPaymentModal');
    modal?.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  function populateModal(d) {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val ?? '—'; };

    set('paModalOpCode',     d.operationCode);
    set('paModalClientName', d.clientName);
    set('paModalClientEmail',d.clientEmail);
    set('paModalClientDoc',  d.clientDocument);
    set('paModalClientPhone',d.clientPhone);
    set('paModalAmount',     d.amountFormatted || formatCurrency(d.amount, d.currency));
    set('paModalCurrency',   d.currency);
    set('paModalMethod',     d.paymentMethod);
    set('paModalDate',       d.dateFormatted || d.date);
    set('paModalRef',        d.gatewayReference);

    // Status banner
    const banner   = document.getElementById('paModalBanner');
    const bannerTxt= document.getElementById('paModalBannerText');
    const statusMap = { aprobado: 'approved', pendiente: 'pending', rechazado: 'rejected' };
    const key       = statusMap[d.status?.toLowerCase()] || 'pending';

    if (banner) {
      banner.className = `pa-status-banner pa-status-banner--${key}`;
    }
    if (bannerTxt) {
      const labels = { approved: 'Pago Aprobado', pending: 'Pago Pendiente', rejected: 'Pago Rechazado' };
      bannerTxt.textContent = labels[key];
    }

    // Gateway JSON
    const pre = document.getElementById('paModalGateway');
    if (pre) {
      const gatewayData = d.gatewayResponse || {
        transactionId:      d.operationCode,
        authorizationCode:  d.authCode || 'N/A',
        responseCode:       d.responseCode || '00',
        responseMessage:    d.status?.toUpperCase(),
        timestamp:          d.date || new Date().toISOString(),
        merchantId:         d.merchantId || '—',
      };
      pre.textContent = JSON.stringify(gatewayData, null, 2);
    }

    // Store txId on modal for action buttons
    if (banner) banner.dataset.txId = d.operationCode || d.id || '';
  }

  function formatCurrency(amount, currency = 'PEN') {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(amount);
  }

  /* ────────────────────────────────────────────────────────────────
     RETRY QUERY
     ──────────────────────────────────────────────────────────────── */
  async function retryQuery(btn, txId) {
    const id = txId || document.getElementById('paModalBanner')?.dataset.txId;
    const restore = window.PayAdmin?.loader?.startBtn(btn, 'Consultando...');
    try {
      // Real app: await fetch(`/api/transactions/${id}/retry`, { method: 'POST' })
      await new Promise(r => setTimeout(r, 2000));
      window.PayAdmin?.toast?.success(`Consulta reintentada · ${id}`);
    } catch {
      window.PayAdmin?.toast?.error('Error al reintentar la consulta.');
    } finally {
      restore?.();
    }
  }

  /* ────────────────────────────────────────────────────────────────
     DOWNLOAD VOUCHER
     ──────────────────────────────────────────────────────────────── */
  function downloadVoucher(txId) {
    const id = txId || document.getElementById('paModalBanner')?.dataset.txId;
    window.PayAdmin?.toast?.info(`Descargando comprobante · ${id}...`);
    // Real app: window.open(`/Transacciones/Voucher/${id}`, '_blank');
  }

  /* ────────────────────────────────────────────────────────────────
     CLIENT-SIDE FILTERS (for static table rows)
     The preferred approach is server-side filtering with form GET,
     but this enables instant search on already-loaded rows.
     ──────────────────────────────────────────────────────────────── */
  function initFilters() {
    const searchInput  = document.getElementById('paTxSearch');
    const statusSelect = document.getElementById('paTxStatus');
    const methodSelect = document.getElementById('paTxMethod');
    const dateInput    = document.getElementById('paTxDate');
    const clearBtn     = document.getElementById('paTxClearFilters');
    const countEl      = document.getElementById('paTxCount');
    const table        = document.getElementById('paTxTable');

    if (!table) return;

    const allRows = () => Array.from(table.querySelectorAll('tbody tr[data-tx-row]'));

    function applyFilters() {
      const q       = searchInput?.value.toLowerCase().trim() || '';
      const status  = statusSelect?.value.toLowerCase() || '';
      const method  = methodSelect?.value.toLowerCase() || '';
      const date    = dateInput?.value || '';

      let visible = 0;

      allRows().forEach(row => {
        const rowText   = row.dataset.txSearch?.toLowerCase() || row.textContent.toLowerCase();
        const rowStatus = row.dataset.txStatus?.toLowerCase() || '';
        const rowMethod = row.dataset.txMethod?.toLowerCase() || '';
        const rowDate   = row.dataset.txDate   || '';

        const matchQ      = !q      || rowText.includes(q);
        const matchStatus = !status || rowStatus.includes(status);
        const matchMethod = !method || rowMethod.includes(method);
        const matchDate   = !date   || rowDate.startsWith(date);

        const show = matchQ && matchStatus && matchMethod && matchDate;
        row.style.display = show ? '' : 'none';
        if (show) visible++;
      });

      if (countEl) countEl.textContent = visible;

      // Show empty state if needed
      const emptyRow = table.querySelector('[data-tx-empty]');
      if (emptyRow) emptyRow.style.display = visible === 0 ? '' : 'none';
    }

    searchInput?.addEventListener('input',   applyFilters);
    statusSelect?.addEventListener('change', applyFilters);
    methodSelect?.addEventListener('change', applyFilters);
    dateInput?.addEventListener('change',    applyFilters);

    clearBtn?.addEventListener('click', () => {
      if (searchInput)  searchInput.value  = '';
      if (statusSelect) statusSelect.value = '';
      if (methodSelect) methodSelect.value = '';
      if (dateInput)    dateInput.value    = '';
      applyFilters();
    });
  }

  /* ────────────────────────────────────────────────────────────────
     MODAL BINDINGS
     ──────────────────────────────────────────────────────────────── */
  function bindModal() {
    const modal = document.getElementById('paPaymentModal');
    if (!modal) return;

    // Close buttons
    modal.querySelectorAll('[data-pa-modal-close]').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });

    // Backdrop click
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });

    // ESC key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !modal.classList.contains('is-hidden')) closeModal();
    });

    // Action buttons inside modal
    document.getElementById('paModalRetryBtn')?.addEventListener('click', function () {
      retryQuery(this);
    });

    document.getElementById('paModalVoucherBtn')?.addEventListener('click', () => {
      downloadVoucher();
    });
  }

  /* ── Init ── */
  function init() {
    initFilters();
    bindModal();
  }

  document.addEventListener('DOMContentLoaded', init);

  // Public API
  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.transactions = {
    openModal, closeModal, retryQuery, downloadVoucher,
  };
})();
