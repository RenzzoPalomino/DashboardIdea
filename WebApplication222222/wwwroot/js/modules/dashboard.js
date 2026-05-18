/* ================================================================
   modules/dashboard.js
   Dashboard: Chart.js, KPI cards, actividad reciente
   Depende de: core/toast.js, core/loader.js
   ================================================================ */

(function () {
  'use strict';

  // ── Ensure Chart.js is available ──
  if (typeof Chart === 'undefined') {
    console.warn('[PayAdmin] Chart.js no está disponible. Cárgalo antes de dashboard.js');
    return;
  }

  /* ── Chart color helpers ── */
  const COLORS = {
    approved: { bar: 'rgba(18,98,248,0.85)',  hover: 'rgba(18,98,248,1)' },
    pending:  { bar: 'rgba(217,119,6,0.75)',  hover: 'rgba(217,119,6,1)' },
    rejected: { bar: 'rgba(220,38,38,0.65)',  hover: 'rgba(220,38,38,0.9)' },
  };

  /* ── Default chart data (overridden by server-rendered JSON) ── */
  const DEFAULT_DATA = {
    '7d': {
      labels:   ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      approved: [145, 210, 187, 245, 198, 320, 280],
      pending:  [ 12,  18,  14,  22,  16,  28,  20],
      rejected: [  8,  11,   9,  14,  10,  18,  12],
    },
    '30d': {
      labels:   Array.from({ length: 30 }, (_, i) => `D${i + 1}`),
      approved: Array.from({ length: 30 }, () => Math.floor(Math.random() * 300 + 80)),
      pending:  Array.from({ length: 30 }, () => Math.floor(Math.random() * 30  + 5)),
      rejected: Array.from({ length: 30 }, () => Math.floor(Math.random() * 20  + 2)),
    },
    '90d': {
      labels:   Array.from({ length: 13 }, (_, i) => `Sem ${i + 1}`),
      approved: [980,1120,1045,1350,1200,1480,1380,1550,1420,1630,1580,1720,1840],
      pending:  [ 90,  85,  78, 102,  94, 112, 108, 120, 115, 130, 125, 140, 155],
      rejected: [ 48,  52,  44,  60,  55,  68,  64,  72,  70,  80,  76,  85,  90],
    },
  };

  let chartInstance = null;
  let currentRange  = '7d';

  /* ── Build Chart.js config ── */
  function buildConfig(rangeData) {
    return {
      type: 'bar',
      data: {
        labels: rangeData.labels,
        datasets: [
          {
            label: 'Aprobados',
            data: rangeData.approved,
            backgroundColor: COLORS.approved.bar,
            hoverBackgroundColor: COLORS.approved.hover,
            borderRadius: 5,
            borderSkipped: false,
          },
          {
            label: 'Pendientes',
            data: rangeData.pending,
            backgroundColor: COLORS.pending.bar,
            hoverBackgroundColor: COLORS.pending.hover,
            borderRadius: 5,
            borderSkipped: false,
          },
          {
            label: 'Rechazados',
            data: rangeData.rejected,
            backgroundColor: COLORS.rejected.bar,
            hoverBackgroundColor: COLORS.rejected.hover,
            borderRadius: 5,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 16,
              font: { family: "'DM Sans', sans-serif", size: 12, weight: '600' },
              color: getComputedStyle(document.documentElement)
                       .getPropertyValue('--pa-text-muted').trim() || '#9ca3af',
            },
          },
          tooltip: {
            backgroundColor: '#0b1120',
            titleColor: '#f1f5f9',
            bodyColor: '#94a3b8',
            borderColor: '#1e2d40',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            titleFont: { family: "'DM Sans', sans-serif", size: 12, weight: '700' },
            bodyFont:  { family: "'DM Sans', sans-serif", size: 12 },
          },
        },
        scales: {
          x: {
            grid:   { display: false },
            border: { display: false },
            ticks: { font: { family: "'DM Sans', sans-serif", size: 11 }, color: '#9ca3af' },
          },
          y: {
            grid:   { color: 'rgba(0,0,0,0.04)', drawBorder: false },
            border: { display: false, dash: [4, 4] },
            ticks: { font: { family: "'DM Sans', sans-serif", size: 11 }, color: '#9ca3af' },
          },
        },
        interaction: { mode: 'index', intersect: false },
        animation:   { duration: 450, easing: 'easeInOutQuart' },
      },
    };
  }

  /* ── Init chart ── */
  function initChart(serverData) {
    const canvas = document.getElementById('paDashChart');
    if (!canvas) return;

    const data = serverData || DEFAULT_DATA;

    chartInstance = new Chart(canvas, buildConfig(data[currentRange] || data['7d']));

    // Store all ranges for switching
    canvas._chartData = data;
  }

  /* ── Update chart range ── */
  function updateChartRange(range) {
    if (!chartInstance) return;
    const canvas = document.getElementById('paDashChart');
    const data   = canvas?._chartData || DEFAULT_DATA;
    const rangeData = data[range];
    if (!rangeData) return;

    currentRange = range;
    chartInstance.data.labels           = rangeData.labels;
    chartInstance.data.datasets[0].data = rangeData.approved;
    chartInstance.data.datasets[1].data = rangeData.pending;
    chartInstance.data.datasets[2].data = rangeData.rejected;
    chartInstance.update();
  }

  /* ── Range buttons ── */
  function bindRangeButtons() {
    document.querySelectorAll('[data-pa-range]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-pa-range]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        updateChartRange(btn.dataset.paRange);
      });
    });
  }

  /* ── KPI refresh button ── */
  function bindRefresh() {
    const btn = document.getElementById('paDashRefresh');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const restore = window.PayAdmin?.loader?.startBtn(btn, 'Actualizando...');
      try {
        // Real app: await fetch('/api/dashboard/kpis')
        await new Promise(r => setTimeout(r, 1200));
        window.PayAdmin?.toast?.success('Dashboard actualizado');
      } catch {
        window.PayAdmin?.toast?.error('Error al actualizar');
      } finally {
        restore?.();
      }
    });
  }

  /* ── Public init (called from Dashboard/Index.cshtml @section Scripts) ──
     Usage:
       PayAdmin.dashboard.init(JSON.parse('@Html.Raw(Json.Serialize(Model.ChartData))'));
  */
  function init(serverChartData) {
    initChart(serverChartData);
    bindRangeButtons();
    bindRefresh();
  }

  /* ── Also expose for Razor inline call ── */
  function initWithData(data) { init(data); }

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.dashboard = { init, initWithData, updateChartRange };

  // Auto-init if canvas exists (no server data needed for static preview)
  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('paDashChart') && !chartInstance) {
      init(null);
    }
  });
})();
