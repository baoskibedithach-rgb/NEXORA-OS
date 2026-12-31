const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function loadCore({ throwOnStorage = false } = {}) {
  const values = new Map();
  const localStorage = {
    getItem(key) {
      if (throwOnStorage) throw new Error('storage blocked');
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      if (throwOnStorage) throw new Error('quota');
      values.set(key, String(value));
    },
    removeItem(key) {
      if (throwOnStorage) throw new Error('storage blocked');
      values.delete(key);
    }
  };

  const document = {
    readyState: 'complete',
    addEventListener() {},
    querySelectorAll() { return []; },
    getElementById() { return null; }
  };
  const window = {
    localStorage,
    performance: { now: () => 1000 },
    addEventListener() {}
  };
  const sandbox = {
    window,
    document,
    performance: window.performance,
    console: { info() {}, warn() {}, error() {} },
    Map, Set, Object, Promise, DOMException,
    setTimeout, clearTimeout, queueMicrotask
  };
  const source = fs.readFileSync('assets/js/00-nexora-engine-core.js', 'utf8');
  vm.runInNewContext(source, sandbox, { filename: '00-nexora-engine-core.js' });
  return { core: window.NexoraCore, window, values };
}

test('event bus delivers events and once listeners only once', () => {
  const { core } = loadCore();
  let normal = 0;
  let once = 0;
  core.events.on('app:test', () => normal++);
  core.events.once('app:test', () => once++);
  core.events.emit('app:test', { id: 'demo' });
  core.events.emit('app:test', { id: 'demo' });
  assert.equal(normal, 2);
  assert.equal(once, 1);
});

test('storage adapter round-trips strings and JSON', () => {
  const { core } = loadCore();
  assert.equal(core.storage.set('theme', 'jade'), true);
  assert.equal(core.storage.get('theme'), 'jade');
  assert.equal(core.storage.writeJSON('profile', { mode: 'pc', scale: 1 }), true);
  assert.deepEqual(JSON.parse(JSON.stringify(core.storage.readJSON('profile'))), { mode: 'pc', scale: 1 });
  assert.equal(core.storage.remove('theme'), true);
  assert.equal(core.storage.get('theme'), null);
});

test('storage adapter falls back to memory when browser storage is blocked', () => {
  const { core } = loadCore({ throwOnStorage: true });
  assert.equal(core.storage.set('temporary', 'kept-in-memory'), false);
  assert.equal(core.storage.get('temporary'), 'kept-in-memory');
});

test('performance monitor reports measured frame timing, not a hard-coded target', () => {
  const { core } = loadCore();
  core.performance.sample(1000);
  core.performance.sample(1017);
  const snapshot = core.performance.snapshot();
  assert.equal(snapshot.frameCount, 2);
  assert.equal(snapshot.frameTime, 17);
  assert.equal(snapshot.fps, 0);
});
