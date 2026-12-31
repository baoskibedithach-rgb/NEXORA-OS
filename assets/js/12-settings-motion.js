/* NEXORA OS v1.7.0 — runtime block 12: settings-motion.
   Extracted from v1.6.8; script order preserved. */
(function(){
  'use strict';
  const STORAGE_KEY = 'nexora_app_open_close_animation_v1';
  const DURATION_MS = 520;
  const EASING = 'cubic-bezier(0.22, 0.75, 0.20, 1)';
  const safeStore = window.__PTOS_SAFE_STORAGE__;

  function readMotionEnabled(){
    try {
      const saved = safeStore ? safeStore.getItem(STORAGE_KEY) : localStorage.getItem(STORAGE_KEY);
      return saved === null || saved === undefined ? true : saved !== 'false';
    } catch(_){ return true; }
  }
  function writeMotionEnabled(enabled){
    try {
      if (safeStore) safeStore.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
      else localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
      return true;
    } catch(_){ return false; }
  }
  function updateSettingsUI(){
    const input = document.getElementById('nexora-app-motion-toggle');
    const status = document.getElementById('nexora-app-motion-status');
    const enabled = readMotionEnabled();
    if (input) input.checked = enabled;
    if (status) {
      status.textContent = enabled ? 'Đang bật · mục tiêu 60 FPS · chuyển động liên tục' : 'Đang tắt · mở/đóng tức thì';
      status.classList.toggle('text-emerald-300', enabled);
      status.classList.toggle('text-slate-400', !enabled);
    }
  }
  window.initNexoraSettingsApp = updateSettingsUI;
  const motionToggle = document.getElementById('nexora-app-motion-toggle');
  if (motionToggle) motionToggle.addEventListener('change', function(){
    const ok = writeMotionEnabled(!!motionToggle.checked);
    if (!ok) {
      motionToggle.checked = !motionToggle.checked;
      if (typeof window.showToast === 'function') window.showToast('Không thể lưu cài đặt trên thiết bị này.');
    } else if (typeof window.showToast === 'function') {
      window.showToast(motionToggle.checked ? 'Đã bật animation ứng dụng · mục tiêu 60 FPS.' : 'Đã tắt animation ứng dụng.');
    }
    updateSettingsUI();
  });

  function cancelAppMotions(app){
    if (!app || !app.__nexoraMotionAnimations) return;
    app.__nexoraMotionAnimations.forEach(function(anim){ try { anim.cancel(); } catch(_){} });
    app.__nexoraMotionAnimations = null;
  }
  function finishAppMotion(app, token){
    if (!app || app.__nexoraMotionToken !== token) return;
    cancelAppMotions(app);
    app.classList.remove('ptos-motion-active', 'ptos-motion-disabled');
    app.__nexoraMotionToken = null;
  }
  function runOpenMotion(app){
    if (!app) return;
    cancelAppMotions(app);
    const surface = app.firstElementChild;
    if (typeof app.animate !== 'function') {
      app.classList.remove('ptos-motion-active');
      app.classList.add('ptos-motion-disabled');
      return;
    }
    const token = {};
    app.__nexoraMotionToken = token;
    app.classList.add('ptos-motion-active');
    const animations = [app.animate(
      [{opacity:0},{opacity:1}],
      {duration:DURATION_MS, easing:EASING, fill:'both'}
    )];
    if (surface && typeof surface.animate === 'function') {
      animations.push(surface.animate([
        {opacity:.82, transform:'translate3d(0, 20px, 0) scale(.978)'},
        {opacity:1, transform:'translate3d(0, 0, 0) scale(1)'}
      ], {duration:DURATION_MS, easing:EASING, fill:'both'}));
    }
    app.__nexoraMotionAnimations = animations;
    let remaining = animations.length;
    animations.forEach(function(anim){
      anim.onfinish = function(){
        remaining--;
        if (remaining <= 0) finishAppMotion(app, token);
      };
    });
  }
  function runCloseMotion(app){
    if (!app) return;
    cancelAppMotions(app);
    const surface = app.firstElementChild;
    if (app.__ptosWindowCloseTimer) {
      window.clearTimeout(app.__ptosWindowCloseTimer);
      app.__ptosWindowCloseTimer = null;
    }
    if (typeof app.animate !== 'function') {
      app.classList.add('hidden');
      app.classList.remove('ptos-window-closing', 'ptos-motion-active');
      return;
    }
    const token = {};
    app.__nexoraMotionToken = token;
    app.classList.add('ptos-motion-active');
    const animations = [app.animate(
      [{opacity:1},{opacity:0}],
      {duration:DURATION_MS, easing:'cubic-bezier(0.55, 0.02, 0.8, 0.22)', fill:'both'}
    )];
    if (surface && typeof surface.animate === 'function') {
      animations.push(surface.animate([
        {opacity:1, transform:'translate3d(0, 0, 0) scale(1)'},
        {opacity:0, transform:'translate3d(0, 18px, 0) scale(.965)'}
      ], {duration:DURATION_MS, easing:'cubic-bezier(0.55, 0.02, 0.8, 0.22)', fill:'both'}));
    }
    app.__nexoraMotionAnimations = animations;
    app.__ptosWindowCloseTimer = window.setTimeout(function(){
      if (app.__nexoraMotionToken !== token) return;
      app.classList.add('hidden');
      app.classList.remove('ptos-window-closing', 'ptos-motion-active', 'ptos-window-open');
      app.__ptosWindowCloseTimer = null;
      finishAppMotion(app, token);
    }, DURATION_MS);
  }

  const previousToggle = window.toggleApp;
  if (typeof previousToggle === 'function') {
    window.toggleApp = function(appId, ...args){
      const app = document.getElementById(appId);
      if (!app) return previousToggle.apply(this, [appId, ...args]);
      const opening = app.classList.contains('hidden') || app.classList.contains('ptos-app-minimized');
      const enabled = readMotionEnabled();
      cancelAppMotions(app);
      if (app.__ptosWindowCloseTimer) {
        window.clearTimeout(app.__ptosWindowCloseTimer);
        app.__ptosWindowCloseTimer = null;
      }
      app.classList.remove('ptos-motion-active', 'ptos-motion-disabled');
      if (enabled) app.classList.add('ptos-motion-active');
      const result = previousToggle.apply(this, [appId, ...args]);
      if (opening) {
        if (enabled) {
          requestAnimationFrame(function(){
            requestAnimationFrame(function(){
              if (!app.classList.contains('hidden') && !app.classList.contains('ptos-window-closing')) runOpenMotion(app);
            });
          });
        }
      } else if (enabled) {
        runCloseMotion(app);
      } else {
        app.classList.add('hidden');
        app.classList.remove('ptos-window-closing', 'ptos-motion-active');
      }
      return result;
    };
  }
  updateSettingsUI();
})();
