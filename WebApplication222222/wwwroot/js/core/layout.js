/* ================================================================
   core/layout.js
   Sidebar toggle, collapse desktop, responsive behavior
   ================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'pa_sidebar_collapsed';

  /** Selectors */
  const layout  = () => document.getElementById('paLayout');
  const sidebar = () => document.getElementById('paSidebar');
  const overlay = () => document.getElementById('paOverlay');
  const toggleBtn = () => document.getElementById('paSidebarToggle');

  const isMobile = () => window.innerWidth < 1024;

  /* ── Restore collapse state on desktop ── */
  function restoreState() {
    if (!isMobile() && localStorage.getItem(STORAGE_KEY) === '1') {
      layout()?.classList.add('is-collapsed');
    }
  }

  /* ── Toggle sidebar ── */
  function toggle() {
    if (isMobile()) {
      toggleMobile();
    } else {
      toggleDesktop();
    }
  }

  function toggleMobile() {
    const sb = sidebar();
    const ov = overlay();
    const isOpen = sb?.classList.contains('is-open');

    if (isOpen) {
      sb?.classList.remove('is-open');
      ov?.classList.remove('is-visible');
      document.body.style.overflow = '';
    } else {
      sb?.classList.add('is-open');
      ov?.classList.add('is-visible');
      document.body.style.overflow = 'hidden';
    }
  }

  function toggleDesktop() {
    const la = layout();
    if (!la) return;
    const collapsed = la.classList.toggle('is-collapsed');
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');

    // Re-render lucide icons after transition
    setTimeout(() => {
      if (window.lucide) window.lucide.createIcons();
    }, 280);
  }

  /* ── Close on overlay click ── */
  function bindOverlay() {
    overlay()?.addEventListener('click', () => {
      sidebar()?.classList.remove('is-open');
      overlay()?.classList.remove('is-visible');
      document.body.style.overflow = '';
    });
  }

  /* ── Auto-close on resize to desktop ── */
  function bindResize() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isMobile()) {
          sidebar()?.classList.remove('is-open');
          overlay()?.classList.remove('is-visible');
          document.body.style.overflow = '';
        }
      }, 150);
    });
  }

  /* ── Active nav link based on current path ── */
  function setActiveNavLink() {
    const currentPath = window.location.pathname.toLowerCase().replace(/\/$/, '');
    document.querySelectorAll('.pa-nav__link').forEach(link => {
      const href = link.getAttribute('href')?.toLowerCase().replace(/\/$/, '');
      if (!href) return;
      const isActive = href === currentPath || (href !== '/' && currentPath.startsWith(href));
      link.classList.toggle('is-active', isActive);
    });
  }

  /* ── Init ── */
  function init() {
    restoreState();
    setActiveNavLink();
    bindOverlay();
    bindResize();

    toggleBtn()?.addEventListener('click', toggle);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.PayAdmin = window.PayAdmin || {};
  window.PayAdmin.layout = { toggle, toggleDesktop, toggleMobile };
})();
