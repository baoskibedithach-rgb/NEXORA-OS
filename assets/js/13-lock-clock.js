/* NEXORA OS v1.7.0 — runtime block 13: lock-clock.
   Extracted from v1.6.8; script order preserved. */
(function () {
  'use strict';
  if (window.__NEXORA_V137_LOCK_CLOCK__) return;
  window.__NEXORA_V137_LOCK_CLOCK__ = true;

  const CLOCK_TZ = 'Asia/Ho_Chi_Minh';
  let lockSequenceTimer = null;
  let lockProgressFrame = null;
  let clockInterval = null;
  let sequenceToken = 0;

  function ensureLockScene() {
    let scene = document.getElementById('nexora-lock-return-screen');
    if (scene) return scene;
    scene = document.createElement('section');
    scene.id = 'nexora-lock-return-screen';
    scene.setAttribute('role', 'status');
    scene.setAttribute('aria-label', 'NEXORA OS đang khóa và chờ người dùng');
    scene.innerHTML = `
      <div class="nx137-lock-content">
        <div class="nx137-lock-emblem" aria-hidden="true"><div class="nx137-lock-orbit"></div>✦</div>
        <div class="nx137-lock-brand">NEXORA <span>OS</span></div>
        <div class="nx137-lock-caption">SECURE SESSION · NEXORA OS</div>
        <div class="nx137-lock-status" id="nx137-lock-status">ĐANG KHÓA PHIÊN LÀM VIỆC</div>
        <div class="nx137-lock-track" aria-hidden="true"><i id="nx137-lock-progress"></i></div>
        <div class="nx137-lock-hint" id="nx137-lock-hint">ĐANG CHUYỂN VỀ MÀN HÌNH CHỜ</div>
      </div>`;
    document.body.appendChild(scene);
    return scene;
  }

  function ensureClock() {
    let root = document.getElementById('nexora-lock-clock');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'nexora-lock-clock';
    root.innerHTML = `
      <div class="nx137-clock-panel" id="nx137-clock-panel" role="dialog" aria-label="Giờ hiện tại" aria-hidden="true">
        <div class="nx137-clock-eyebrow">NEXORA · GIỜ HIỆN TẠI</div>
        <div class="nx137-clock-time" id="nx137-clock-time">--:--:--</div>
        <div class="nx137-clock-date" id="nx137-clock-date">Đang cập nhật ngày...</div>
        <div class="nx137-clock-zone">VIỆT NAM · GMT+7</div>
      </div>
      <button class="nx137-clock-trigger" id="nx137-clock-trigger" type="button" aria-expanded="false" aria-controls="nx137-clock-panel">
        <span class="nx137-clock-trigger-icon" aria-hidden="true">◷</span>
        <span>NHẤN ĐỂ XEM GIỜ</span>
      </button>`;
    document.body.appendChild(root);
    const trigger = root.querySelector('#nx137-clock-trigger');
    trigger.addEventListener('click', function () {
      const open = root.classList.toggle('nexora-clock-open');
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      root.querySelector('#nx137-clock-panel').setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) updateClock();
    });
    document.addEventListener('pointerdown', function (event) {
      if (!root.classList.contains('nexora-clock-open') || root.contains(event.target)) return;
      root.classList.remove('nexora-clock-open');
      trigger.setAttribute('aria-expanded', 'false');
      root.querySelector('#nx137-clock-panel').setAttribute('aria-hidden', 'true');
    }, true);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root.classList.contains('nexora-clock-open')) {
        root.classList.remove('nexora-clock-open');
        trigger.setAttribute('aria-expanded', 'false');
        root.querySelector('#nx137-clock-panel').setAttribute('aria-hidden', 'true');
      }
    });
    return root;
  }

  function updateClock() {
    const timeEl = document.getElementById('nx137-clock-time');
    const dateEl = document.getElementById('nx137-clock-date');
    if (!timeEl || !dateEl) return;
    const now = new Date();
    try {
      timeEl.textContent = new Intl.DateTimeFormat('vi-VN', {
        timeZone: CLOCK_TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).format(now);
      dateEl.textContent = new Intl.DateTimeFormat('vi-VN', {
        timeZone: CLOCK_TZ, weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
      }).format(now);
    } catch (_) {
      timeEl.textContent = now.toLocaleTimeString('vi-VN', { hour12: false });
      dateEl.textContent = now.toLocaleDateString('vi-VN', { dateStyle: 'full' });
    }
  }

  function showClock() {
    const root = ensureClock();
    updateClock();
    root.classList.add('nexora-clock-visible');
    if (clockInterval) clearInterval(clockInterval);
    clockInterval = setInterval(function () {
      if (root.classList.contains('nexora-clock-visible')) updateClock();
    }, 1000);
  }

  function hideClock() {
    const root = document.getElementById('nexora-lock-clock');
    if (root) {
      root.classList.remove('nexora-clock-visible', 'nexora-clock-open');
      const trigger = root.querySelector('#nx137-clock-trigger');
      const panel = root.querySelector('#nx137-clock-panel');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (panel) panel.setAttribute('aria-hidden', 'true');
    }
    if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
  }

  function clearSequence() {
    sequenceToken++;
    if (lockSequenceTimer) { clearTimeout(lockSequenceTimer); lockSequenceTimer = null; }
    if (lockProgressFrame) { cancelAnimationFrame(lockProgressFrame); lockProgressFrame = null; }
  }

  function showLockWaitingSequence() {
    clearSequence();
    const token = sequenceToken;
    const scene = ensureLockScene();
    const fill = scene.querySelector('#nx137-lock-progress');
    const status = scene.querySelector('#nx137-lock-status');
    const hint = scene.querySelector('#nx137-lock-hint');
    scene.style.visibility = 'visible';
    scene.classList.remove('nexora-lock-exit', 'nexora-lock-visible');
    if (fill) fill.style.transform = 'scaleX(0)';
    if (status) status.textContent = 'ĐANG KHÓA PHIÊN LÀM VIỆC';
    if (hint) hint.textContent = 'ĐANG CHUYỂN VỀ MÀN HÌNH CHỜ';
    void scene.offsetWidth;
    scene.classList.add('nexora-lock-visible');
    showClock();

    const duration = 1150;
    let start = 0;
    function frame(now) {
      if (token !== sequenceToken || !scene.isConnected) return;
      if (!start) start = now;
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 1.35);
      if (fill) fill.style.transform = 'scaleX(' + eased.toFixed(4) + ')';
      if (ratio >= 1) {
        lockProgressFrame = null;
        if (status) status.textContent = 'NEXORA OS ĐÃ KHÓA';
        if (hint) hint.textContent = 'ĐANG CHỜ BẠN MỞ KHÓA';
        lockSequenceTimer = setTimeout(function () {
          if (token !== sequenceToken) return;
          scene.classList.remove('nexora-lock-visible');
          scene.classList.add('nexora-lock-exit');
          lockSequenceTimer = setTimeout(function () {
            if (token !== sequenceToken) return;
            scene.classList.remove('nexora-lock-exit');
            scene.style.visibility = 'hidden';
            if (typeof window.showAuthScreenAnimated === 'function') window.showAuthScreenAnimated();
            else {
              const auth = document.getElementById('auth-screen');
              if (auth) { auth.classList.remove('hidden'); auth.setAttribute('aria-hidden', 'false'); }
            }
            const password = document.getElementById('auth-password-input');
            if (password) password.focus({ preventScroll: true });
            lockSequenceTimer = null;
          }, 430);
        }, 420);
        return;
      }
      lockProgressFrame = requestAnimationFrame(frame);
    }
    lockProgressFrame = requestAnimationFrame(frame);
  }

  // Replace the old direct lock-to-login jump with a boot-like secure waiting sequence.
  window.lockSystem = function () {
    const body = document.body;
    if (window.nexoraWorkspaceEntryTimer !== null && window.nexoraWorkspaceEntryTimer !== undefined) clearTimeout(window.nexoraWorkspaceEntryTimer);
    if (window.nexoraWorkspaceExitTimer !== null && window.nexoraWorkspaceExitTimer !== undefined) clearTimeout(window.nexoraWorkspaceExitTimer);
    if (body) {
      body.classList.remove('nexora-session-enter', 'nexora-session-exit');
      void body.offsetWidth;
      body.classList.add('nexora-session-exit');
      if (window.__nexoraWorkspaceHideTimer) clearTimeout(window.__nexoraWorkspaceHideTimer);
      // Match the existing desktop close animation (~620 ms), then hard-hide it.
      window.__nexoraWorkspaceHideTimer = window.setTimeout(function () {
        body.classList.remove('nexora-session-exit');
        body.classList.add('nexora-workspace-locked');
        window.__nexoraWorkspaceHideTimer = null;
      }, 700);
    }
    const passwordInput = document.getElementById('auth-password-input');
    const authError = document.getElementById('auth-error');
    if (passwordInput) passwordInput.value = '';
    if (authError) authError.classList.add('hidden');
    if (typeof window.syncAuthScreenMode === 'function') window.syncAuthScreenMode();
    if (typeof window.checkLockout === 'function' && !window.checkLockout()) {
      const lockoutMessage = document.getElementById('lockout-msg');
      if (lockoutMessage) lockoutMessage.classList.add('hidden');
    }
    if (typeof window.closeElementModal === 'function') window.closeElementModal();
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) {
      authScreen.classList.add('hidden');
      authScreen.classList.remove('nexora-auth-enter', 'nexora-auth-exit');
      authScreen.setAttribute('aria-hidden', 'true');
      authScreen.dataset.nexoraLeaving = '0';
    }
    showLockWaitingSequence();
    if (typeof window.showToast === 'function') window.showToast('Đã khóa NEXORA OS. Hệ thống đang chờ bạn mở khóa.');
  };

  // The clock disappears once the login succeeds and the workspace becomes visible.
  const auth = document.getElementById('auth-screen');
  if (auth) {
    const observer = new MutationObserver(function () {
      if (auth.classList.contains('hidden')) hideClock();
    });
    observer.observe(auth, { attributes: true, attributeFilter: ['class'] });
  }

  // Expose safe helpers for internal wake/lock flows and automated testing.
  window.__NEXORA_V137__ = {
    showClock, hideClock,
    getClockText: function () {
      return {
        time: document.getElementById('nx137-clock-time')?.textContent || '',
        date: document.getElementById('nx137-clock-date')?.textContent || ''
      };
    }
  };
})();
