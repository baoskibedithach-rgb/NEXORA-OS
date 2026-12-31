/* NEXORA OS v1.7.0 — runtime block 17: video-library.
   Extracted from v1.6.8; script order preserved. */
(function () {
  'use strict';
  const STORAGE_KEY = 'nexora_saved_video_links_v1';
  let directPlayerObjectUrl = null;

  function safeStore() { return window.__PTOS_SAFE_STORAGE__ || window.localStorage; }
  function readLinks() {
    try {
      const raw = safeStore().getItem(STORAGE_KEY) || '[]';
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) { console.warn('Không đọc được danh sách liên kết video:', error); return []; }
  }
  function writeLinks(records) {
    try { safeStore().setItem(STORAGE_KEY, JSON.stringify(records)); return true; }
    catch (error) { console.error('Không lưu được liên kết video:', error); return false; }
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function field(id) { return document.getElementById(id); }
  function getForm(which) {
    const prefix = which === 'image' ? 'nexora-image-video-' : 'nexora-video-link-';
    const urlId = which === 'image' ? 'nexora-image-video-link-input' : 'nexora-video-link-input';
    const url = String(field(urlId)?.value || '').trim();
    const start = Number(field(prefix + 'start')?.value);
    const end = Number(field(prefix + 'end')?.value);
    if (!url) throw new Error('Hãy dán liên kết YouTube hoặc URL video trước.');
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) throw new Error('Mốc kết thúc phải lớn hơn mốc bắt đầu.');
    let parsed;
    try { parsed = new URL(url); } catch (_) { throw new Error('Liên kết chưa đúng định dạng. Hãy dán URL đầy đủ, bắt đầu bằng https:// hoặc http://.'); }
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Chỉ hỗ trợ liên kết HTTP hoặc HTTPS.');
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    let videoId = null;
    const isYoutubeHost = host === 'youtu.be' || host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com';
    if (host === 'youtu.be') videoId = parsed.pathname.split('/').filter(Boolean)[0] || null;
    else if (isYoutubeHost) {
      videoId = parsed.searchParams.get('v');
      if (!videoId) {
        const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/);
        if (match) videoId = match[1];
      }
    }
    if (isYoutubeHost && (!videoId || !/^[A-Za-z0-9_-]{6,}$/.test(videoId))) throw new Error('Không nhận diện được mã video YouTube trong liên kết này.');
    return { url, parsed, start, end, videoId, kind: videoId ? 'youtube' : 'direct' };
  }
  function formatSeconds(seconds) {
    const whole = Math.max(0, Math.floor(Number(seconds) || 0));
    const minutes = Math.floor(whole / 60);
    const secs = whole % 60;
    return minutes ? `${minutes}:${String(secs).padStart(2, '0')}` : `${secs}s`;
  }
  function setStatus(message, isError, which) {
    const el = field(which === 'image' ? 'nexora-image-video-status' : 'nexora-video-link-status');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('text-rose-300', !!isError);
    el.classList.toggle('text-slate-400', !isError);
  }
  function currentImage() {
    try {
      if (typeof switcherImages !== 'undefined' && typeof switcherIndex !== 'undefined' && switcherImages[switcherIndex]) return switcherImages[switcherIndex];
    } catch (_) {}
    return null;
  }
  function setImageSourceLabel() {
    const el = field('nexora-image-video-source');
    if (!el) return;
    const image = currentImage();
    el.textContent = image ? `Ảnh đang gắn: ${image.name || 'Ảnh đã chọn'}` : 'Chưa chọn ảnh';
  }
  function openVideoLibrary() {
    const app = field('app-video-wallpaper');
    if (!app) return;
    if (app.classList.contains('hidden') || app.classList.contains('ptos-app-minimized')) {
      if (typeof openNexoraVideoLibraryFromImage === 'function') openNexoraVideoLibraryFromImage();
      else if (typeof toggleApp === 'function') toggleApp('app-video-wallpaper');
      else app.classList.remove('hidden');
    }
    if (typeof nexoraLoadImageVideoLibrary === 'function') nexoraLoadImageVideoLibrary();
    renderSavedLinks();
  }
  function copyImageFormToVideoForm() {
    const url = field('nexora-image-video-link-input')?.value || '';
    const start = field('nexora-image-video-start')?.value || '0';
    const end = field('nexora-image-video-end')?.value || '10';
    if (field('nexora-video-link-input')) field('nexora-video-link-input').value = url;
    if (field('nexora-video-link-start')) field('nexora-video-link-start').value = start;
    if (field('nexora-video-link-end')) field('nexora-video-link-end').value = end;
  }
  function updateExternalLink(originalUrl, parsed, videoId, start) {
    const anchor = field('nexora-video-link-open-external');
    if (!anchor) return;
    let href = originalUrl;
    if (videoId) {
      const target = new URL('https://www.youtube.com/watch');
      target.searchParams.set('v', videoId);
      target.searchParams.set('t', `${Math.floor(start)}s`);
      href = target.toString();
    }
    anchor.href = href;
    anchor.classList.remove('hidden');
  }

  window.nexoraConnectVideoLink = function (which, autoplay) {
    try {
      const data = getForm(which === 'image' ? 'image' : 'video');
      const frameWrap = field('nexora-video-link-frame-wrap');
      const frame = field('nexora-video-link-frame');
      const video = field('nexora-video-link-player');
      const empty = field('nexora-video-link-empty');
      if (!frameWrap || !frame || !video || !empty) throw new Error('Không tìm thấy vùng trình phát video. Hãy mở NEXORA VIDEO LIBRARY rồi thử lại.');
      empty.classList.add('hidden');
      updateExternalLink(data.url, data.parsed, data.videoId, data.start);
      if (data.kind === 'youtube') {
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.classList.add('hidden');

        // YouTube error 153 means the embed request arrived without an HTTP Referer.
        // A local file:// page has no valid HTTP(S) origin, and JavaScript cannot forge
        // the Referer header. Explain this instead of presenting a broken player.
        const hasHttpsOrigin = window.location.protocol === 'https:' &&
          typeof window.location.origin === 'string' &&
          window.location.origin !== 'null';
        if (!hasHttpsOrigin) {
          frame.src = 'about:blank';
          frameWrap.classList.add('hidden');
          empty.classList.remove('hidden');
          empty.innerHTML = '<div class="max-w-md px-4 text-center"><i class="fa-brands fa-youtube text-3xl text-red-400 block mb-2"></i><b class="text-sm text-white">Cần mở NEXORA bằng HTTPS để nhúng YouTube</b><p class="mt-2 text-[10px] leading-relaxed text-slate-400">Nếu mở tệp HTML bằng file://, trình duyệt không gửi HTTP Referer nên YouTube chặn trình phát (lỗi 153). Hãy mở bản NEXORA trên website HTTPS, chẳng hạn GitHub Pages, hoặc dùng nút “Mở video gốc”.</p></div>';
          setStatus('Chưa thể nhúng YouTube: trang NEXORA hiện không có địa chỉ HTTPS hợp lệ để gửi HTTP Referer. Hãy chạy bản website HTTPS hoặc bấm “Mở video gốc”.', true, 'video');
          return true;
        }

        frameWrap.classList.remove('hidden');
        empty.classList.add('hidden');
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        const embed = new URL(`https://www.youtube.com/embed/${encodeURIComponent(data.videoId)}`);
        embed.searchParams.set('playsinline', '1');
        embed.searchParams.set('rel', '0');
        embed.searchParams.set('start', String(Math.floor(data.start)));
        embed.searchParams.set('end', String(Math.ceil(data.end)));
        embed.searchParams.set('autoplay', autoplay ? '1' : '0');
        // Origin identifies the HTTPS host to the IFrame player; the browser still
        // supplies the actual HTTP Referer according to the referrer policy above.
        embed.searchParams.set('origin', window.location.origin);
        if (autoplay) embed.searchParams.set('mute', '1');
        frame.src = embed.toString();
        setStatus(`Đã gửi yêu cầu nhúng YouTube từ ${window.location.origin}. Đoạn được chọn: ${formatSeconds(data.start)} → ${formatSeconds(data.end)}. Nếu vẫn báo lỗi 153, máy chủ website có thể đang chặn HTTP Referer; hãy kiểm tra Referrer-Policy ở máy chủ.`, false, 'video');
      } else {
        frame.src = 'about:blank';
        frameWrap.classList.add('hidden');
        video.classList.remove('hidden');
        video.pause();
        video.onerror = () => setStatus('Không mở được URL video trực tiếp. Hãy kiểm tra liên kết công khai và định dạng được trình duyệt hỗ trợ (MP4/WebM).', true, 'video');
        video.onloadedmetadata = () => {
          const duration = Number(video.duration);
          if (Number.isFinite(duration) && data.end > duration + 0.05) {
            setStatus(`Đã đọc video dài ${duration.toFixed(1)} giây, nhưng mốc kết thúc đang vượt quá thời lượng. Hãy chỉnh mốc kết thúc xuống ${duration.toFixed(1)} giây hoặc thấp hơn.`, true, 'video');
            return;
          }
          if (data.start >= duration) {
            setStatus('Mốc bắt đầu nằm ngoài thời lượng video. Hãy chỉnh lại thời gian.', true, 'video');
            return;
          }
          try { video.currentTime = data.start; } catch (_) {}
          setStatus(`Đã kết nối video trực tiếp. Thời lượng nguồn: ${duration.toFixed(1)} giây · đoạn chọn ${data.start.toFixed(1)}s → ${data.end.toFixed(1)}s.`, false, 'video');
          if (autoplay) video.play().catch(() => setStatus('Trình duyệt chặn tự phát. Hãy bấm nút Play trên trình phát.', false, 'video'));
        };
        video.ontimeupdate = () => {
          const currentEnd = Number(field('nexora-video-link-end')?.value);
          if (Number.isFinite(currentEnd) && video.currentTime >= currentEnd) {
            video.pause();
            video.ontimeupdate = null;
            setStatus('Đã phát đến mốc kết thúc đã chọn.', false, 'video');
          }
        };
        video.src = data.url;
        video.load();
        setStatus('Đang tải video từ liên kết trực tiếp…', false, 'video');
      }
      return true;
    } catch (error) {
      setStatus(error.message || 'Không thể kết nối liên kết video.', true, which === 'image' ? 'image' : 'video');
      return false;
    }
  };

  window.nexoraConnectFromImageLibrary = function () {
    try { getForm('image'); } catch (error) { setStatus(error.message, true, 'image'); return; }
    copyImageFormToVideoForm();
    openVideoLibrary();
    window.nexoraConnectVideoLink('video', true);
    setStatus('Đã chuyển liên kết của ảnh đang chọn sang Thư viện video. Liên kết được xem trước ở cửa sổ bên cạnh.', false, 'image');
  };

  function saveVideoLink(which) {
    const data = getForm(which);
    const image = which === 'image' ? currentImage() : null;
    if (which === 'image' && !image) throw new Error('Hãy chọn một ảnh trong Thư viện ảnh trước khi gắn liên kết.');
    const record = {
      id: 'nxl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      url: data.url,
      kind: data.kind,
      videoId: data.videoId || null,
      start: data.start,
      end: data.end,
      sourceImageId: image?.id || null,
      sourceImageName: image?.name || null,
      createdAt: Date.now()
    };
    const records = readLinks();
    records.unshift(record);
    if (!writeLinks(records)) throw new Error('Không thể lưu liên kết trên thiết bị này. Hãy kiểm tra dung lượng lưu trữ.');
    if (image) {
      image.linkedVideoIds = Array.from(new Set([...(image.linkedVideoIds || []), record.id]));
      try { if (typeof saveSwitcherImages === 'function') saveSwitcherImages(); } catch (_) {}
      setStatus(`Đã lưu liên kết ${data.kind === 'youtube' ? 'YouTube' : 'video'} cho ảnh “${image.name || 'đã chọn'}”.`, false, 'image');
    } else {
      setStatus('Đã lưu liên kết vào danh sách video trên thiết bị.', false, 'video');
    }
    renderSavedLinks();
    return record;
  }
  window.nexoraSaveVideoLinkFromImageLibrary = function () {
    try { saveVideoLink('image'); openVideoLibrary(); }
    catch (error) { setStatus(error.message, true, 'image'); }
  };
  window.nexoraSaveVideoLinkFromVideoLibrary = function () {
    try { saveVideoLink('video'); }
    catch (error) { setStatus(error.message, true, 'video'); }
  };

  function renderSavedLinks() {
    const list = field('nexora-saved-video-links-list');
    if (!list) return;
    const records = readLinks().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!records.length) {
      list.innerHTML = '<p class="text-[10px] text-slate-500">Chưa có liên kết nào. Dán URL ở trên rồi bấm “Lưu liên kết”.</p>';
      return;
    }
    list.innerHTML = records.map(record => {
      const id = esc(record.id);
      const type = record.kind === 'youtube' ? 'YouTube' : 'Video URL';
      const source = record.sourceImageName ? ` · Ảnh: ${esc(record.sourceImageName)}` : '';
      const start = Number(record.start || 0);
      const end = Number(record.end || 0);
      const external = record.videoId ? `https://www.youtube.com/watch?v=${encodeURIComponent(record.videoId)}&t=${Math.floor(start)}s` : record.url;
      return `<article class="rounded-xl border border-slate-700 bg-slate-950/70 p-3 flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
        <div class="min-w-0"><b class="block text-[10px] text-white">${type}${source}</b><span class="block truncate text-[9px] text-slate-400 mt-1">${esc(record.url)}</span><span class="block text-[9px] text-sky-200 mt-1">Đoạn ${start.toFixed(1)}s → ${end.toFixed(1)}s · ${Math.max(0, end - start).toFixed(1)} giây</span></div>
        <div class="flex shrink-0 flex-wrap gap-2"><button type="button" onclick="nexoraLoadSavedVideoLink('${id}')" class="rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-2 text-[9px] font-bold text-white">Nạp & xem</button><a href="${esc(external)}" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-2 text-[9px] font-bold text-slate-200">Mở gốc ↗</a><button type="button" onclick="nexoraDeleteSavedVideoLink('${id}')" class="rounded-lg bg-rose-950/70 hover:bg-rose-800 px-3 py-2 text-[9px] font-bold text-rose-200">Xóa</button></div>
      </article>`;
    }).join('');
  }
  window.nexoraRenderSavedVideoLinks = renderSavedLinks;
  window.nexoraLoadSavedVideoLink = function (id) {
    const record = readLinks().find(item => item.id === id);
    if (!record) { setStatus('Không tìm thấy liên kết đã lưu.', true, 'video'); return; }
    if (field('nexora-video-link-input')) field('nexora-video-link-input').value = record.url;
    if (field('nexora-video-link-start')) field('nexora-video-link-start').value = record.start;
    if (field('nexora-video-link-end')) field('nexora-video-link-end').value = record.end;
    window.nexoraConnectVideoLink('video', true);
    if (record.sourceImageName) setStatus(`Đã nạp liên kết từng gắn với ảnh “${record.sourceImageName}”.`, false, 'video');
  };
  window.nexoraDeleteSavedVideoLink = function (id) {
    const remaining = readLinks().filter(item => item.id !== id);
    if (!writeLinks(remaining)) { setStatus('Không thể xóa liên kết khỏi bộ nhớ.', true, 'video'); return; }
    try {
      if (typeof switcherImages !== 'undefined') switcherImages.forEach(image => { image.linkedVideoIds = (image.linkedVideoIds || []).filter(videoId => videoId !== id); });
      if (typeof saveSwitcherImages === 'function') saveSwitcherImages();
    } catch (_) {}
    renderSavedLinks();
    setStatus('Đã xóa liên kết video đã lưu.', false, 'video');
  };

  // Keep the selected image label in sync with the photo carousel.
  const originalRender = window.renderSwitcherImages;
  if (typeof originalRender === 'function' && !originalRender.__nexoraLinkWrapped) {
    const wrapped = function () { const result = originalRender.apply(this, arguments); setImageSourceLabel(); return result; };
    wrapped.__nexoraLinkWrapped = true;
    window.renderSwitcherImages = wrapped;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderSavedLinks, { once: true });
  else renderSavedLinks();
  setImageSourceLabel();
})();
