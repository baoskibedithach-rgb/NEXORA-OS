/* NEXORA OS v1.7.0 — runtime block 3: runtime-guard.
   Extracted from v1.6.8; script order preserved. */
(function () {
      const originalWarn = console.warn;
      console.warn = function (...args) {
        if (typeof args[0] === 'string' && args[0].includes('cdn.tailwindcss.com')) return;
        return originalWarn.apply(console, args);
      };
    })();
