/* NEXORA OS v1.7.0 — runtime block 11: boot-sequence.
   Extracted from v1.6.8; script order preserved. */
(function () {
  'use strict';
  const welcome = document.getElementById('nexora-welcome-screen');
  const card = document.getElementById('nexora-welcome-card');
  if (!welcome || !card || document.getElementById('nexora-boot-sequence')) return;

  const starPoints = [
    [4,18,2,2.8,-1.2],[8,68,2,3.8,-2.5],[12,34,2,4.5,-.4],[17,12,1,3.2,-2.1],
    [21,79,2,3.6,-1.7],[25,29,2,4.2,-3.1],[29,57,1,3.1,-.8],[33,9,2,4.7,-2.8],
    [38,73,2,3.9,-1.9],[42,21,1,3.4,-.3],[47,11,2,4.1,-2.2],[52,82,1,3.5,-1.5],
    [57,28,2,4.4,-3.0],[62,66,2,3.2,-.7],[67,14,1,4.8,-2.6],[72,48,2,3.7,-1.4],
    [77,75,1,4.0,-.5],[81,23,2,3.3,-2.4],[86,58,2,4.6,-1.1],[91,35,1,3.5,-3.2],
    [95,12,2,4.3,-1.8],[14,91,1,3.8,-.9],[36,91,2,4.9,-2.7],[74,92,2,3.6,-1.3],
    [89,86,1,4.2,-2.0],[5,43,1,3.1,-.6],[55,46,1,4.7,-2.9],[97,70,2,3.4,-1.6]
  ];

  function makeCosmosBackdrop() {
    const backdrop = document.createElement('div');
    backdrop.className = 'nx-cosmos-backdrop nx-startup-cosmos';
    backdrop.setAttribute('aria-hidden', 'true');
    const stars = starPoints.map(([x,y,size,duration,delay]) =>
      `<i class="nx-ref-star" style="--x:${x}%;--y:${y}%;--s:${size}px;--t:${duration}s;--delay:${delay}s"></i>`
    ).join('');
    backdrop.innerHTML = stars + `
      <i class="nx-ref-spark spark-a"></i><i class="nx-ref-spark spark-b"></i>
      <i class="nx-ref-spark spark-c"></i><i class="nx-ref-spark spark-d"></i>
      <div class="nx-cosmos-nebula nebula-a"></div><div class="nx-cosmos-nebula nebula-b"></div>
      <div class="nx-cosmos-wide-orbit orbit-a"></div>
      <div class="nx-cosmos-wide-orbit orbit-b"></div>
      <div class="nx-cosmos-wide-orbit orbit-c"></div>`;
    return backdrop;
  }

  // The welcome scene and the boot scene share one visual language.
  if (!welcome.querySelector('.nx-startup-cosmos')) {
    welcome.insertBefore(makeCosmosBackdrop(), welcome.firstChild);
  }

  const boot = document.createElement('section');
  boot.id = 'nexora-boot-sequence';
  boot.setAttribute('role', 'status');
  boot.setAttribute('aria-label', 'NEXORA OS đang tải');
  boot.innerHTML = `
    <div class="nx-startup-vignette" aria-hidden="true"></div>
    <div class="nx-ref-lockup nx-startup-lockup">
      <div class="nx-ref-emblem nx-startup-emblem" aria-hidden="true">
        <div class="nx-ref-emblem-orbit">
          <span class="nx150-orbit-motion motion-a"><i class="nx-ref-emblem-satellite satellite-a"></i></span>
          <span class="nx150-orbit-motion motion-b"><i class="nx-ref-emblem-satellite satellite-b"></i></span>
        </div>
        <div class="nx-ref-emblem-star"></div>
        <div class="nx-ref-blackhole"></div>
        <div class="nx-ref-emblem-aura"></div>
      </div>
      <div class="nx-ref-wordmark"><span>NEXORA</span><b>OS</b></div>
      <div class="nx-startup-golden-label">GOLDEN EDITION</div>
      <div class="nx-startup-white-label">WHITE EDITION</div>
      <div class="nx-ref-tagline"><i></i><span>NEXT GENERATION OPERATING SYSTEM</span><i></i></div>
      <div class="nx153-progress-wrap" aria-label="Đang tải NEXORA OS"><div class="nx153-startup-progress" role="progressbar" aria-label="Tiến trình tải NEXORA OS" aria-valuemin="1" aria-valuemax="100" aria-valuenow="1"><span style="width:1%"></span></div><span class="nx153-progress-value" aria-live="off">1%</span></div>
    </div>`;
  boot.insertBefore(makeCosmosBackdrop(), boot.firstChild);

  // Prevent a welcome-screen flash until the boot scene has completely finished.
  welcome.classList.add('nexora-boot-pending');
  document.body.appendChild(boot);

  // The visible startup progress runs from 1% to 100% over exactly 5 seconds.
  const loadDuration = 5000;
  const progressTrack = boot.querySelector('.nx153-startup-progress');
  const progressFill = progressTrack ? progressTrack.querySelector('span') : null;
  const progressLabel = boot.querySelector('.nx153-progress-value');
  let progressStart = 0;
  let progressFrame = 0;
  let finished = false;

  function setBootProgress(value) {
    const pct = Math.max(1, Math.min(100, Math.round(value)));
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = pct + '%';
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(pct));
  }

  function updateBootProgress(now) {
    const elapsed = Math.max(0, now - progressStart);
    const pct = elapsed >= loadDuration ? 100 : 1 + (elapsed / loadDuration) * 99;
    setBootProgress(pct);
    if (pct < 100) progressFrame = window.requestAnimationFrame(updateBootProgress);
  }

  function finishBoot() {
    if (!boot.isConnected || finished) return;
    finished = true;
    window.setTimeout(function () {
      boot.classList.add('nexora-boot-exit');
      window.setTimeout(function () {
        boot.remove();
        document.body.classList.remove('nexora-preboot-loading');
        welcome.classList.remove('nexora-boot-pending');
        card.classList.remove('nexora-welcome-reveal', 'nexora-exit');
        void card.offsetWidth;
        card.classList.add('nexora-welcome-reveal');
        const continueButton = document.getElementById('nexora-welcome-continue');
        if (continueButton) continueButton.disabled = false;
      }, 440);
    }, 180);
  }

  // Start after a paint; the emblem animation remains visible for the short boot interval.
  void boot.offsetWidth;
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      boot.classList.add('nexora-boot-play');
      progressStart = performance.now();
      setBootProgress(1);
      progressFrame = window.requestAnimationFrame(updateBootProgress);
      window.setTimeout(function () {
        if (progressFrame) window.cancelAnimationFrame(progressFrame);
        setBootProgress(100);
        finishBoot();
      }, loadDuration);
    });
  });
})();
