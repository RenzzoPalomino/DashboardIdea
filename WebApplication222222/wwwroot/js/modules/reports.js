/* ================================================================
   modules/reports.js
   Reportes: gráfico donut de distribución + línea de tendencia
   Depende de: Chart.js
   ================================================================ */

(function () {
  'use strict';

  if (typeof Chart === 'undefined') return;

  /* ── Donut: payment status distribution ── */
  function initDonutChart(serverData) {
    const canvas = document.getElementById('paReportDonut');
    if (!canvas) return;

    const data = serverData || { approved: 2341, pending: 128, rejected: 47 };
    const total = data.approved + data.pending + data.rejected;

    new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Aprobados', 'Pendientes', 'Rechazados'],
        datasets: [{
          data: [data.approved, data.pending, data.rejected],
          backgroundColor: ['rgba(18,98,248,0.85)', 'rgba(217,119,6,0.8)', 'rgba(220,38,38,0.7)'],
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        cutout: '70%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16,
              font: { family: "'DM Sans', sans-serif", size: 12, weight: '600' },
              color: '#6b7280',
            },
          },
          tooltip: {
            backgroundColor: '#0b1120',
            callbacks: {
              label: ctx => {
                const pct = ((ctx.raw / total) * 100).toFixed(1);
                return ` ${ctx.label}: ${ctx.raw.toLocaleString('es-PE')} (${pct}%)`;
              },
            },
          },
        },
        animation: { duration: 600, easing: 'easeInOutQuart' },
      },
    });
  }

  /* ── Line chart: daily revenue trend ── */
  function initTrendChart(serverData) {
    const canvas = document.getElementById('paReportTrend');
    if (!canvas) return;

    const labels = serverData?.labels
      || Array.from({ length: 30 }, (_, i) => `D${i + 1}`);
    const values = serverData?.values
      || Array.from({ length: 30 }, () => Math.floor(Math.random() * 80000 + 20000));

    new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Monto procesado (S/.)',
          data: values,
          borderColor: 'rgba(18,98,248,0.9)',
          backgroundColor: 'rgba(18,98,248,0.06)',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b1120',
            callbacks: {
              label: ctx => ` S/. ${ctx.raw.toLocaleString('es-PE')}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { font: { family: "'DM Sans', sans-serif", size: 11 }, color: '#9ca3af', maxTicksLimit: 10 },
          },
          y: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            border: { display: false },
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              color: '#9ca3af',
              callback: v => `S/. ${(v / 1000).toFixed(0)}k`,
            },
          },
        },
        interaction: { mode: 'index', intersect: false },
        animation: { duration: 500 },
      },
    });
  }

  function init(serverData) {
    initDonutChart(serverData?.distribution);
    initTrendChart(serverData?.trend);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('paReportDonut') || document.getElementById('paReportTrend')) {
      init(null);
    }
  });

  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.reports = { init };
})();
