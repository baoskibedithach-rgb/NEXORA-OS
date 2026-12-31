/* NEXORA OS v1.7.0 — runtime block 6: edition-labels.
   Extracted from v1.6.8; script order preserved. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var edition = document.documentElement.getAttribute('data-nexora-edition') || 'standard';
    var labels = {
      golden: '✦ GOLDEN EDITION · RARE APPEARANCE',
      ruby: '♦ RUBY EDITION · ACHIEVEMENT UNLOCKED',
      amethyst: '✦ AMETHYST / JADE EDITION · ACHIEVEMENT UNLOCKED'
    };
    if (!labels[edition]) return;
    var shortLabel = labels[edition].replace(' · RARE APPEARANCE', '');
    ['nexora-golden-badge', 'nexora-login-golden-badge'].forEach(function (id) {
      var node = document.getElementById(id);
      if (!node) return;
      node.textContent = labels[edition];
      node.setAttribute('aria-label', shortLabel);
    });
  }, { once: true });
})();
