/* NEXORA OS v1.7.0 — runtime block 9: brand-layer.
   Extracted from v1.6.8; script order preserved. */
(function () {
    'use strict';
    const BRAND_NAME = 'NEXORA OS';
    const replaceBrand = (value) => String(value)
      .replace(/\bPTOS\b/gi, 'NEXORA')
      .replace(/NEXORA\s+NovaOS\s+v1\.1\.8\s+Offline\s+Edition/gi, 'NEXORA OS v1.1.9 Offline Edition');
    const ignoredTags = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'PRE', 'CODE', 'NOSCRIPT']);
    const ignoredSelector = 'script,style,textarea,pre,code,noscript,[contenteditable="true"]';
    function shouldSkipText(node) {
      const parent = node && node.parentElement;
      return !parent || !!parent.closest(ignoredSelector);
    }
    function updateText(node) {
      if (!node || node.nodeType !== Node.TEXT_NODE || shouldSkipText(node)) return;
      const next = replaceBrand(node.nodeValue || '');
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    function updateAttributes(el) {
      if (!el || el.nodeType !== Node.ELEMENT_NODE || ignoredTags.has(el.tagName)) return;
      for (const name of ['title', 'aria-label', 'placeholder', 'alt']) {
        if (!el.hasAttribute(name)) continue;
        const oldValue = el.getAttribute(name);
        const nextValue = replaceBrand(oldValue);
        if (nextValue !== oldValue) el.setAttribute(name, nextValue);
      }
    }
    function scan(node) {
      if (!node) return;
      if (node.nodeType === Node.TEXT_NODE) { updateText(node); return; }
      if (node.nodeType !== Node.ELEMENT_NODE && node !== document) return;
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (ignoredTags.has(node.tagName) || node.matches('[contenteditable="true"]')) return;
        updateAttributes(node);
      }
      for (const child of Array.from(node.childNodes || [])) scan(child);
    }
    document.title = 'NEXORA OS v1.6.8 Offline Edition';
    document.documentElement.dataset.brand = 'nexora';
    scan(document.body || document.documentElement);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'characterData') updateText(record.target);
        else if (record.type === 'attributes') updateAttributes(record.target);
        else if (record.type === 'childList') record.addedNodes.forEach(scan);
      }
    });
    observer.observe(document.body || document.documentElement, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['title', 'aria-label', 'placeholder', 'alt']
    });
    window.NEXORA_BRAND_NAME = BRAND_NAME;
  })();
