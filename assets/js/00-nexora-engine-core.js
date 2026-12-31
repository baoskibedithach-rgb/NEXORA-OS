/* NEXORA Engine Core v2 — experimental foundation.
 * Dependency-free runtime for GitHub Pages. This file is loaded before feature scripts.
 * It deliberately keeps the current DOM/UI contract while modern services are introduced.
 */
(function (global) {
  'use strict';
  if (global.NexoraCore && global.NexoraCore.version === '2.0.0-alpha.1') return;

  const hasDOM = typeof document !== 'undefined';
  const memory = new Map();
  const listeners = new Map();
  const cleanups = new Set();
  const startedAt = (global.performance && performance.now) ? performance.now() : Date.now();

  const logger = Object.freeze({
    info: (...args) => console.info('[NEXORA]', ...args),
    warn: (...args) => console.warn('[NEXORA]', ...args),
    error: (...args) => console.error('[NEXORA]', ...args)
  });

  const events = {
    on(type, listener, options = {}) {
      if (typeof type !== 'string' || typeof listener !== 'function') {
        throw new TypeError('NexoraCore.events.on expects an event name and listener.');
      }
      const entry = { listener, once: !!options.once, active: true };
      const bucket = listeners.get(type) || new Set();
      bucket.add(entry);
      listeners.set(type, bucket);
      const off = () => {
        if (!entry.active) return;
        entry.active = false;
        bucket.delete(entry);
        if (!bucket.size) listeners.delete(type);
      };
      if (options.signal) {
        if (options.signal.aborted) off();
        else options.signal.addEventListener('abort', off, { once: true });
      }
      return off;
    },
    once(type, listener, options = {}) {
      return this.on(type, listener, { ...options, once: true });
    },
    emit(type, detail) {
      const bucket = listeners.get(type);
      if (!bucket || !bucket.size) return 0;
      let delivered = 0;
      for (const entry of Array.from(bucket)) {
        if (!entry.active) continue;
        try {
          entry.listener(detail, type);
          delivered++;
        } catch (error) {
          logger.error('Event listener failed:', type, error);
        }
        if (entry.once) {
          entry.active = false;
          bucket.delete(entry);
        }
      }
      if (!bucket.size) listeners.delete(type);
      return delivered;
    },
    clear(type) {
      if (type) listeners.delete(type);
      else listeners.clear();
    },
    waitFor(type, { signal, timeout = 0 } = {}) {
      return new Promise((resolve, reject) => {
        let timer = 0;
        const off = this.once(type, value => {
          if (timer) clearTimeout(timer);
          resolve(value);
        }, { signal });
        if (signal) {
          signal.addEventListener('abort', () => {
            off();
            reject(signal.reason || new DOMException('Aborted', 'AbortError'));
          }, { once: true });
        }
        if (timeout > 0) {
          timer = setTimeout(() => {
            off();
            reject(new Error('Timed out waiting for event: ' + type));
          }, timeout);
        }
      });
    }
  };

  const storage = {
    get(key, fallback = null) {
      const name = String(key);
      try {
        const value = global.localStorage.getItem(name);
        if (value !== null) {
          memory.set(name, value);
          return value;
        }
      } catch (error) {
        logger.warn('Persistent storage read unavailable; using memory fallback.', error);
      }
      return memory.has(name) ? memory.get(name) : fallback;
    },
    set(key, value) {
      const name = String(key);
      const text = String(value);
      memory.set(name, text);
      try {
        global.localStorage.setItem(name, text);
        return true;
      } catch (error) {
        logger.warn('Persistent storage write unavailable; value kept for this session.', error);
        return false;
      }
    },
    remove(key) {
      const name = String(key);
      memory.delete(name);
      try {
        global.localStorage.removeItem(name);
        return true;
      } catch (error) {
        logger.warn('Persistent storage remove unavailable.', error);
        return false;
      }
    },
    readJSON(key, fallback = null) {
      const raw = this.get(key, null);
      if (raw === null) return fallback;
      try { return JSON.parse(raw); }
      catch (error) {
        logger.warn('Invalid JSON in storage key:', key, error);
        return fallback;
      }
    },
    writeJSON(key, value) {
      try { return this.set(key, JSON.stringify(value)); }
      catch (error) {
        logger.error('Could not serialize storage value:', key, error);
        return false;
      }
    }
  };

  const lifecycle = {
    add(cleanup) {
      if (typeof cleanup !== 'function') throw new TypeError('Cleanup must be a function.');
      cleanups.add(cleanup);
      return () => cleanups.delete(cleanup);
    },
    disposeAll() {
      for (const cleanup of Array.from(cleanups)) {
        try { cleanup(); } catch (error) { logger.warn('Cleanup failed:', error); }
      }
      cleanups.clear();
    },
    get size() { return cleanups.size; }
  };

  const windows = {
    list() {
      if (!hasDOM) return [];
      return Array.from(document.querySelectorAll('.ptos-app-window')).filter(node =>
        !node.classList.contains('hidden') &&
        !node.classList.contains('ptos-app-minimized') &&
        !node.classList.contains('ptos-window-closing')
      );
    },
    focus(target) {
      if (!hasDOM) return false;
      const node = typeof target === 'string' ? document.getElementById(target) : target;
      if (!node || !node.classList.contains('ptos-app-window')) return false;
      const currentMax = this.list().reduce((max, item) => Math.max(max, Number(item.style.zIndex) || 0), 100);
      node.style.zIndex = String(Math.min(currentMax + 1, 2147483000));
      events.emit('window:focus', { id: node.id, element: node, zIndex: node.style.zIndex });
      return true;
    },
    snapshot() {
      return this.list().map(node => ({
        id: node.id,
        title: node.querySelector('[data-window-title],.window-title,h2,h3')?.textContent?.trim() || node.id,
        zIndex: Number(node.style.zIndex) || 0
      }));
    }
  };

  const performanceMonitor = {
    frameCount: 0,
    fps: 0,
    frameTime: 0,
    longFrames: 0,
    _last: 0,
    _windowStart: 0,
    _windowFrames: 0,
    sample(now) {
      const t = Number(now) || (global.performance?.now?.() ?? Date.now());
      if (this._last) {
        const delta = t - this._last;
        this.frameTime = delta;
        if (delta > 50) this.longFrames++;
      }
      this._last = t;
      this.frameCount++;
      this._windowFrames++;
      if (!this._windowStart) this._windowStart = t;
      if (t - this._windowStart >= 1000) {
        this.fps = Math.round(this._windowFrames * 1000 / Math.max(1, t - this._windowStart));
        this._windowFrames = 0;
        this._windowStart = t;
        events.emit('performance:sample', this.snapshot());
      }
    },
    snapshot() {
      return Object.freeze({
        fps: this.fps,
        frameTime: Math.round(this.frameTime * 10) / 10,
        longFrames: this.longFrames,
        frameCount: this.frameCount,
        uptimeMs: Math.round((global.performance?.now?.() ?? Date.now()) - startedAt)
      });
    }
  };

  const core = Object.freeze({
    version: '2.0.0-alpha.1',
    events,
    storage,
    lifecycle,
    windows,
    performance: performanceMonitor,
    logger,
    ready: hasDOM ? Promise.resolve(document) : Promise.resolve(null)
  });
  global.NexoraCore = core;
  global.__NEXORA_ENGINE_VERSION__ = core.version;

  if (hasDOM) {
    let bridgeInstalled = false;
    const installLegacyBridge = () => {
      if (bridgeInstalled) return;
      const original = global.toggleApp;
      if (typeof original === 'function') {
        bridgeInstalled = true;
        global.toggleApp = function nexoraCoreToggleApp(appId, ...args) {
          const node = document.getElementById(appId);
          const wasClosed = !!node && (node.classList.contains('hidden') || node.classList.contains('ptos-app-minimized'));
          const result = original.apply(this, [appId, ...args]);
          queueMicrotask(() => {
            const current = document.getElementById(appId);
            if (current && !current.classList.contains('hidden') && !current.classList.contains('ptos-app-minimized')) {
              windows.focus(current);
              events.emit(wasClosed ? 'app:open' : 'app:toggle', { id: appId, element: current });
            } else {
              events.emit('app:close', { id: appId });
            }
          });
          return result;
        };
      }
    };

    document.addEventListener('pointerdown', event => {
      const node = event.target?.closest?.('.ptos-app-window');
      if (node) windows.focus(node);
    }, true);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', installLegacyBridge, { once: true });
    } else {
      installLegacyBridge();
    }
    global.addEventListener('load', installLegacyBridge, { once: true });
    global.addEventListener('pagehide', () => lifecycle.disposeAll(), { once: true });
    global.addEventListener('error', event => {
      events.emit('runtime:error', { message: event.message, source: event.filename, line: event.lineno });
    });
    global.addEventListener('unhandledrejection', event => {
      events.emit('runtime:rejection', { reason: event.reason });
      logger.error('Unhandled promise rejection:', event.reason);
    });
  }

  logger.info('Engine core ready', core.version);
})(window);
