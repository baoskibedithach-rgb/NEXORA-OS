/* NEXORA Engine v2 — Screen Recorder feature module.
 * Extracted from the v1.6.8 desktop runtime; public function names are preserved.
 * Loaded after the desktop runtime so existing UI handlers and shared helpers remain available.
 */
(function(){
'use strict';
// ==================== APP: PTOS QUAY VIDEO SIÊU NÉT ====================
    const vrState = {
      recorder: null,
      displayStream: null,
      micStream: null,
      audioContext: null,
      mixedStream: null,
      chunks: [],
      clips: [],
      timerInterval: null,
      meterRaf: null,
      startedAt: 0,
      pausedDuration: 0,
      pausedAt: 0,
      mode: 'fullscreen'
    };

    function initVideoRecorderApp() {
      const menu = document.getElementById('vr-options-menu');
      if (menu && !vrState.recorder) menu.classList.add('hidden');
      renderPTOSVideoClips();
    }

    function toggleVideoRecordMenu() {
      const menu = document.getElementById('vr-options-menu');
      if (!menu) return;
      menu.classList.toggle('hidden');
    }

    function getBestVideoRecorderMime() {
      const candidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=h264,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      for (const mime of candidates) {
        if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
          return mime;
        }
      }
      return '';
    }

    function getVideoBitrateForHeight(height, fps) {
      // Screen recordings contain fine text and UI edges; use a higher bitrate than general web video.
      // 60 FPS receives extra bitrate to preserve detail during scrolling and cursor movement.
      const fpsFactor = fps >= 60 ? 1.4 : 1.0;
      if (height >= 2160) return Math.round(32000000 * fpsFactor); // 32 / 44.8 Mbps
      if (height >= 1440) return Math.round(20000000 * fpsFactor); // 20 / 28 Mbps
      return Math.round(12000000 * fpsFactor);                    // 12 / 16.8 Mbps
    }

    async function startPTOSVideoRecording(mode) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        showToast('Trình duyệt này không hỗ trợ API quay màn hình.');
        return;
      }
      if (vrState.recorder && vrState.recorder.state !== 'inactive') {
        showToast('Đang có phiên quay hoạt động.');
        return;
      }

      const targetHeight = Number(document.getElementById('vr-resolution')?.value || 2160);
      const targetWidth = targetHeight === 2160 ? 3840 : targetHeight === 1440 ? 2560 : 1920;
      const targetFps = Number(document.getElementById('vr-fps')?.value || 60);

      const videoConstraints = {
        width: { ideal: targetWidth, max: 3840 },
        height: { ideal: targetHeight, max: 2160 },
        frameRate: { ideal: targetFps, max: 60 },
        cursor: 'always'
      };
      if (mode === 'single') {
        videoConstraints.displaySurface = 'window';
      } else if (mode === 'fullscreen') {
        videoConstraints.displaySurface = 'monitor';
      }

      const wantAudioMix = mode === 'audio_mix';

      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: videoConstraints,
          audio: wantAudioMix ? {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          } : true,
          systemAudio: 'include',
          preferCurrentTab: false
        });

        const videoTrack = displayStream.getVideoTracks()[0];
        if (videoTrack) {
          if ('contentHint' in videoTrack) videoTrack.contentHint = 'text'; // prioritize sharp UI text and edges over motion smoothing
          try {
            await videoTrack.applyConstraints({
              width: { ideal: targetWidth },
              height: { ideal: targetHeight },
              frameRate: { ideal: targetFps }
            });
          } catch (_) {}
        }

        let micStream = null;
        let audioContext = null;
        const outputTracks = [...displayStream.getVideoTracks()];

        if (wantAudioMix) {
          try {
            micStream = await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
              },
              video: false
            });
          } catch (_) {
            showToast('Không truy cập được Micro — hệ thống sẽ chỉ thu tiếng màn hình.');
          }

          const sysAudioTracks = displayStream.getAudioTracks();
          const micAudioTracks = micStream ? micStream.getAudioTracks() : [];

          if (sysAudioTracks.length > 0 || micAudioTracks.length > 0) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            audioContext = new AudioCtx();
            if (audioContext.state === 'suspended') {
              await audioContext.resume();
            }
            const destination = audioContext.createMediaStreamDestination();

            if (sysAudioTracks.length > 0) {
              const sysSource = audioContext.createMediaStreamSource(new MediaStream(sysAudioTracks));
              sysSource.connect(destination);
            }
            if (micAudioTracks.length > 0) {
              const micSource = audioContext.createMediaStreamSource(new MediaStream(micAudioTracks));
              micSource.connect(destination);
              startPTOSMicLevelMeter(audioContext, micSource);
            }
            destination.stream.getAudioTracks().forEach(track => outputTracks.push(track));
          }
        } else {
          displayStream.getAudioTracks().forEach(track => outputTracks.push(track));
        }

        const mixedStream = new MediaStream(outputTracks);
        const mimeType = getBestVideoRecorderMime();
        const recorderOptions = {
          videoBitsPerSecond: getVideoBitrateForHeight(targetHeight, targetFps),
          audioBitsPerSecond: 192000
        };
        if (mimeType) recorderOptions.mimeType = mimeType;

        const recorder = new MediaRecorder(mixedStream, recorderOptions);
        vrState.recorder = recorder;
        vrState.displayStream = displayStream;
        vrState.micStream = micStream;
        vrState.audioContext = audioContext;
        vrState.mixedStream = mixedStream;
        vrState.chunks = [];
        vrState.mode = mode;

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            vrState.chunks.push(event.data);
          }
        };

        recorder.onstop = () => {
          finalizePTOSVideoClip(mimeType || 'video/webm');
        };

        if (videoTrack) {
          videoTrack.onended = () => {
            if (vrState.recorder && vrState.recorder.state !== 'inactive') {
              stopPTOSVideoRecording();
            }
          };
        }

        const previewEl = document.getElementById('vr-preview');
        const idleEl = document.getElementById('vr-idle-panel');
        const activeBar = document.getElementById('vr-active-controls');
        const liveBadge = document.getElementById('vr-live-badge');
        const modeLabel = document.getElementById('vr-mode-label');
        const infoEl = document.getElementById('vr-stream-info');

        if (previewEl) {
          previewEl.srcObject = displayStream;
          previewEl.classList.remove('hidden');
        }
        if (idleEl) idleEl.classList.add('hidden');
        if (activeBar) {
          activeBar.classList.remove('hidden');
          activeBar.classList.add('flex');
        }
        const pauseBtn = document.getElementById('vr-pause-btn');
        if (pauseBtn) {
          pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> <span>Tạm dừng</span>';
          pauseBtn.setAttribute('aria-label', 'Tạm dừng quay (phím cách)');
          pauseBtn.title = 'Nhấn Space hoặc nút này để tạm dừng quay';
        }
        if (liveBadge) {
          liveBadge.classList.remove('hidden');
          liveBadge.classList.add('flex');
        }

        const modeTitles = {
          single: 'Chế độ 1: Đang quay 1 cửa sổ / thẻ',
          fullscreen: 'Chế độ 2: Đang quay toàn màn hình',
          audio_mix: 'Chế độ 3: Đang quay tiếng hệ thống + Micro'
        };
        if (modeLabel) modeLabel.textContent = modeTitles[mode] || 'Đang quay...';

        const settings = videoTrack ? videoTrack.getSettings() : {};
        const actualW = Number(settings.width) || 0;
        const actualH = Number(settings.height) || 0;
        const actualFps = Math.round(Number(settings.frameRate) || 0);
        const targetLabel = `${targetWidth}×${targetHeight}`;
        const bitrateMbps = (recorderOptions.videoBitsPerSecond / 1000000).toFixed(1);
        if (infoEl) {
          infoEl.classList.remove('text-slate-400', 'text-amber-300', 'text-emerald-300');
          if (actualW > 0 && actualH > 0) {
            const belowTarget = actualW < targetWidth || actualH < targetHeight;
            const actualLabel = `${actualW}×${actualH}`;
            if (belowTarget) {
              infoEl.classList.add('text-amber-300');
              infoEl.textContent = `NGUỒN THỰC TẾ: ${actualLabel}${actualFps ? ` @ ${actualFps} FPS` : ''} · ĐÃ CHỌN: ${targetLabel} · ${bitrateMbps} Mbps · Cảnh báo: nguồn chia sẻ thấp hơn mức đã chọn; tệp sẽ không có chi tiết 4K thật. Hãy chọn màn hình có độ phân giải ${targetLabel}.`;
              showToast(`Nguồn đang chia sẻ chỉ đạt ${actualLabel}, không phải ${targetLabel}.`);
            } else {
              infoEl.classList.add('text-emerald-300');
              infoEl.textContent = `NGUỒN THỰC TẾ: ${actualLabel}${actualFps ? ` @ ${actualFps} FPS` : ''} · ${bitrateMbps} Mbps · Audio: ${mixedStream.getAudioTracks().length} track`;
            }
          } else {
            infoEl.classList.add('text-amber-300');
            infoEl.textContent = `ĐÃ CHỌN: ${targetLabel} · ${bitrateMbps} Mbps · Trình duyệt không cung cấp kích thước nguồn; NEXORA không thể xác nhận video là 4K thật.`;
          }
        }

        recorder.start(1000);
        vrState.startedAt = Date.now();
        vrState.pausedDuration = 0;
        vrState.pausedAt = 0;
        startPTOSVideoTimer();
        showToast('Bắt đầu quay video!');
      } catch (err) {
        stopVideoRecorderCleanup();
        if (err && err.name === 'NotAllowedError') {
          showToast('Bạn đã hủy chọn nguồn quay.');
        } else {
          showToast('Không thể khởi tạo trình quay: ' + (err?.message || 'Lỗi không xác định'));
        }
      }
    }

    function startPTOSMicLevelMeter(audioContext, sourceNode) {
      const wrap = document.getElementById('vr-mic-meter-wrap');
      const bar = document.getElementById('vr-mic-bar');
      if (!wrap || !bar) return;
      wrap.classList.remove('hidden');
      wrap.classList.add('flex');

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      sourceNode.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const update = () => {
        if (!vrState.recorder || vrState.recorder.state === 'inactive') return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const pct = Math.min(100, Math.round((avg / 90) * 100));
        bar.style.width = pct + '%';
        vrState.meterRaf = requestAnimationFrame(update);
      };
      vrState.meterRaf = requestAnimationFrame(update);
    }

    function startPTOSVideoTimer() {
      clearInterval(vrState.timerInterval);
      const timerEl = document.getElementById('vr-timer');
      vrState.timerInterval = setInterval(() => {
        if (!vrState.recorder || vrState.recorder.state === 'paused') return;
        const elapsedSec = Math.max(0, Math.floor((Date.now() - vrState.startedAt - vrState.pausedDuration) / 1000));
        const h = String(Math.floor(elapsedSec / 3600)).padStart(2, '0');
        const m = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, '0');
        const s = String(elapsedSec % 60).padStart(2, '0');
        if (timerEl) timerEl.textContent = `${h}:${m}:${s}`;
      }, 250);
    }

    function togglePausePTOSVideo() {
      const rec = vrState.recorder;
      const btn = document.getElementById('vr-pause-btn');
      if (!rec) return false;

      try {
        if (rec.state === 'recording') {
          rec.pause();
          vrState.pausedAt = Date.now();
          if (btn) {
            btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>Tiếp tục</span>';
            btn.setAttribute('aria-label', 'Tiếp tục quay (phím cách)');
            btn.title = 'Nhấn Space hoặc nút này để tiếp tục quay';
          }
          showToast('Đã tạm dừng quay. Nhấn Space để tiếp tục.');
          return true;
        }

        if (rec.state === 'paused') {
          rec.resume();
          if (vrState.pausedAt) {
            vrState.pausedDuration += Date.now() - vrState.pausedAt;
          }
          vrState.pausedAt = 0;
          if (btn) {
            btn.innerHTML = '<i class="fa-solid fa-pause"></i> <span>Tạm dừng</span>';
            btn.setAttribute('aria-label', 'Tạm dừng quay (phím cách)');
            btn.title = 'Nhấn Space hoặc nút này để tạm dừng quay';
          }
          showToast('Tiếp tục quay.');
          return true;
        }
      } catch (err) {
        showToast('Không thể đổi trạng thái quay: ' + (err?.message || 'Lỗi không xác định'));
      }
      return false;
    }

    // Space toggles pause/resume only while MediaRecorder is active.
    // Capture phase prevents Space from also triggering in-game actions or page scrolling.
    // Typing fields and editable regions keep their normal spacebar behavior.
    if (!window.__nexoraRecorderSpaceShortcutV162) {
      window.__nexoraRecorderSpaceShortcutV162 = true;
      document.addEventListener('keydown', (event) => {
        if ((event.code !== 'Space' && event.key !== ' ') ||
            event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;

        const target = event.target;
        if (target && (
          target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || '') ||
          (target.closest && target.closest('[contenteditable="true"], [contenteditable=""], input, textarea, select'))
        )) return;

        const rec = vrState.recorder;
        if (!rec || (rec.state !== 'recording' && rec.state !== 'paused')) return;

        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
        togglePausePTOSVideo();
      }, { capture: true });
    }

    function stopPTOSVideoRecording() {
      if (vrState.recorder && vrState.recorder.state !== 'inactive') {
        vrState.recorder.stop();
      } else {
        stopVideoRecorderCleanup();
      }
    }

    function finalizePTOSVideoClip(mimeType) {
      const chunks = vrState.chunks.slice();
      const mode = vrState.mode;
      const durationSec = Math.max(1, Math.round((Date.now() - vrState.startedAt - vrState.pausedDuration) / 1000));
      stopVideoRecorderCleanup();

      if (!chunks.length) return;
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const modeTag = mode === 'single' ? '1-cua-so' : mode === 'audio_mix' ? 'tieng-va-mic' : 'toan-man-hinh';
      const filename = `PTOS_${modeTag}_${stamp}.${ext}`;
      const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);

      vrState.clips.unshift({
        id: Date.now() + Math.random(),
        name: filename,
        url,
        sizeMB,
        durationSec,
        mode
      });
      renderPTOSVideoClips();
      showToast(`Đã lưu video (${sizeMB} MB)!`);
    }

    function stopVideoRecorderCleanup() {
      clearInterval(vrState.timerInterval);
      vrState.timerInterval = null;
      if (vrState.meterRaf) {
        cancelAnimationFrame(vrState.meterRaf);
        vrState.meterRaf = null;
      }

      [vrState.mixedStream, vrState.displayStream, vrState.micStream].forEach(stream => {
        if (stream) {
          stream.getTracks().forEach(track => {
            try { track.stop(); } catch (_) {}
          });
        }
      });
      if (vrState.audioContext) {
        vrState.audioContext.close().catch(() => {});
      }

      vrState.recorder = null;
      vrState.displayStream = null;
      vrState.micStream = null;
      vrState.audioContext = null;
      vrState.mixedStream = null;
      vrState.chunks = [];

      const previewEl = document.getElementById('vr-preview');
      const idleEl = document.getElementById('vr-idle-panel');
      const activeBar = document.getElementById('vr-active-controls');
      const liveBadge = document.getElementById('vr-live-badge');
      const micWrap = document.getElementById('vr-mic-meter-wrap');
      const pauseBtn = document.getElementById('vr-pause-btn');
      const infoEl = document.getElementById('vr-stream-info');
      const timerEl = document.getElementById('vr-timer');

      if (previewEl) {
        previewEl.srcObject = null;
        previewEl.classList.add('hidden');
      }
      if (idleEl) idleEl.classList.remove('hidden');
      if (activeBar) {
        activeBar.classList.add('hidden');
        activeBar.classList.remove('flex');
      }
      if (liveBadge) {
        liveBadge.classList.add('hidden');
        liveBadge.classList.remove('flex');
      }
      if (micWrap) {
        micWrap.classList.add('hidden');
        micWrap.classList.remove('flex');
      }
      if (pauseBtn) {
        pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> <span>Tạm dừng</span>';
      }
      if (infoEl) {
        infoEl.textContent = 'Chế độ: Tăng tốc phần cứng · Xả đệm 1s chống lag';
      }
      if (timerEl) {
        timerEl.textContent = '00:00:00';
      }
    }

    function deletePTOSVideoClip(id) {
      const idx = vrState.clips.findIndex(c => c.id === id);
      if (idx === -1) return;
      URL.revokeObjectURL(vrState.clips[idx].url);
      vrState.clips.splice(idx, 1);
      renderPTOSVideoClips();
      showToast('Đã xóa video khỏi danh sách.');
    }

    function renderPTOSVideoClips() {
      const listEl = document.getElementById('vr-recordings-list');
      const countEl = document.getElementById('vr-clip-count');
      if (!listEl) return;
      if (countEl) countEl.textContent = `${vrState.clips.length} video`;

      if (!vrState.clips.length) {
        listEl.innerHTML = '<p class="text-[11px] text-slate-500 text-center py-4">Chưa có bản quay nào. Nhấn <b>Quay</b> để bắt đầu ghi hình.</p>';
        return;
      }

      listEl.innerHTML = vrState.clips.map(clip => `
        <div class="rounded-xl border border-slate-700/80 bg-slate-950/80 p-3 flex flex-col gap-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-white truncate">${clip.name}</div>
              <div class="text-[10px] text-slate-400">Thời lượng: ${clip.durationSec}s · Dung lượng: ${clip.sizeMB} MB</div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <a href="${clip.url}" download="${clip.name}"
                class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition flex items-center gap-1.5">
                <i class="fa-solid fa-download"></i> Tải về
              </a>
              <button type="button" onclick="deletePTOSVideoClip(${clip.id})"
                class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white text-[11px] transition" title="Xóa">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
          <video src="${clip.url}" controls playsinline class="w-full max-h-56 rounded-lg bg-black border border-slate-800"></video>
        </div>
      `).join('');
    }

Object.assign(window, {
  initVideoRecorderApp,
  toggleVideoRecordMenu,
  getBestVideoRecorderMime,
  getVideoBitrateForHeight,
  startPTOSVideoRecording,
  startPTOSMicLevelMeter,
  startPTOSVideoTimer,
  togglePausePTOSVideo,
  stopPTOSVideoRecording,
  finalizePTOSVideoClip,
  stopVideoRecorderCleanup,
  deletePTOSVideoClip,
  renderPTOSVideoClips
});
})();
