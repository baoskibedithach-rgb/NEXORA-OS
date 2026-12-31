/* NEXORA OS v1.7.0 — runtime block 16: frame-throttle.
   Extracted from v1.6.8; script order preserved. */
(function () {
  'use strict';
  var root = document.documentElement;
  function syncVisibility() {
    if (root) root.classList.toggle('nexora-v158-tab-hidden', !!document.hidden);
  }
  document.addEventListener('visibilitychange', syncVisibility, { passive:true });
  window.addEventListener('pagehide', syncVisibility, { passive:true });
  window.addEventListener('pageshow', syncVisibility, { passive:true });
  syncVisibility();
})();
