/* NEXORA OS v1.7.0 — runtime block 10: sleep-controller.
   Extracted from v1.6.8; script order preserved. */
(function () {
    'use strict';
    const IDLE_LIMIT_MS = 20 * 60 * 1000;
    const welcome = document.getElementById('nexora-welcome-screen');
    const continueButton = document.getElementById('nexora-welcome-continue');
    const authScreen = document.getElementById('auth-screen');
    const sleepScreen = document.getElementById('nexora-sleep-screen');
    const wakeButton = document.getElementById('nexora-wake-button');
    if (!welcome || !continueButton || !authScreen || !sleepScreen || !wakeButton) return;

    let idleTimer = null;
    let isSleeping = false;
    let lastMouseMoveReset = 0;

    function isSystemUnlocked() {
      return welcome.classList.contains('hidden') && authScreen.classList.contains('hidden');
    }
    function hideSleepScreen() {
      isSleeping = false;
      sleepScreen.classList.add('hidden');
      sleepScreen.setAttribute('aria-hidden', 'true');
    }
    function clearIdleTimer() {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = null;
    }
    function resetIdleTimer() {
      clearIdleTimer();
      if (!isSystemUnlocked() || isSleeping) return;
      idleTimer = window.setTimeout(function () {
        if (!isSystemUnlocked()) return;
        isSleeping = true;
        sleepScreen.classList.remove('hidden');
        sleepScreen.setAttribute('aria-hidden', 'false');
      }, IDLE_LIMIT_MS);
    }
    function wakeSystem(event) {
      if (!isSleeping) return;
      if (event) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
      }
      hideSleepScreen();
      resetIdleTimer();
    }

    continueButton.addEventListener('click', function () {
      if (continueButton.disabled) return;
      continueButton.disabled = true;
      const welcomeCard = document.getElementById('nexora-welcome-card');
      // Đóng cả lớp nền và thẻ chào mừng; sau đó mới mở lớp đăng nhập.
      welcome.classList.add('nexora-welcome-exit-scene');
      if (welcomeCard) welcomeCard.classList.add('nexora-exit');
      window.setTimeout(function () {
        welcome.classList.add('hidden');
        welcome.classList.remove('nexora-welcome-exit-scene');
        if (welcomeCard) welcomeCard.classList.remove('nexora-exit');
        if (typeof showAuthScreenAnimated === 'function') showAuthScreenAnimated();
        else {
          authScreen.classList.remove('hidden');
          void authScreen.offsetWidth;
          authScreen.classList.add('nexora-auth-enter');
        }
        const loginButton = document.getElementById('auth-btn');
        if (loginButton) window.setTimeout(function () {
          try { loginButton.focus({ preventScroll: true }); } catch (_) { loginButton.focus(); }
        }, 500);
      }, 540);
    });
    wakeButton.addEventListener('click', wakeSystem);

    function handleActivity(event) {
      if (isSleeping) {
        if (event.type === 'mousemove' || event.type === 'wheel') return;
        wakeSystem(event);
        return;
      }
      if (event.type === 'mousemove') {
        const now = Date.now();
        if (now - lastMouseMoveReset < 900) return;
        lastMouseMoveReset = now;
      }
      resetIdleTimer();
    }
    ['pointerdown', 'keydown', 'touchstart', 'wheel', 'mousemove'].forEach(function (eventName) {
      document.addEventListener(eventName, handleActivity, { capture: true, passive: eventName !== 'keydown' });
    });

    const authObserver = new MutationObserver(function () {
      if (isSystemUnlocked()) resetIdleTimer();
      else {
        clearIdleTimer();
        if (isSleeping) hideSleepScreen();
      }
    });
    authObserver.observe(authScreen, { attributes: true, attributeFilter: ['class'] });

    // Defensive initial state: show welcome, keep login hidden until Continue is pressed.
    welcome.classList.remove('hidden');
    authScreen.classList.add('hidden');
    sleepScreen.classList.add('hidden');
    sleepScreen.setAttribute('aria-hidden', 'true');
  })();
