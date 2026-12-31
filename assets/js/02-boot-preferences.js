/* NEXORA OS v1.7.0 — runtime block 2: boot-preferences.
   Extracted from v1.6.8; script order preserved. */
(function () {
      let realStorage = null;
      try { const candidate = window.localStorage; candidate.getItem('__ptos_storage_probe__'); realStorage = candidate; } catch (_) {}
      if (realStorage) { window.__PTOS_SAFE_STORAGE__ = realStorage; return; }
      const prefix = '__PTOS_OFFLINE_STORAGE__:';
      let values = {};
      try { if (window.name && window.name.startsWith(prefix)) values = JSON.parse(window.name.slice(prefix.length)) || {}; } catch (_) { values = {}; }
      const persist = () => { try { window.name = prefix + JSON.stringify(values); } catch (_) {} };
      window.__PTOS_SAFE_STORAGE__ = {
        getItem(key) { key = String(key); return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : null; },
        setItem(key, value) { values[String(key)] = String(value); persist(); },
        removeItem(key) { delete values[String(key)]; persist(); },
        clear() { values = {}; persist(); },
        key(index) { return Object.keys(values)[Number(index)] ?? null; },
        get length() { return Object.keys(values).length; }
      };
    })();
