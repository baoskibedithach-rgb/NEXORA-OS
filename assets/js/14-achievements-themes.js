/* NEXORA OS v1.7.0 — runtime block 14: achievements-themes.
   Extracted from v1.6.8; script order preserved. */
(function () {
  'use strict';
  const STORAGE_KEY = 'nexora_achievements_v1';
  const THEME_KEY = 'nexora_theme_preference_v1';
  const ACHIEVEMENT_DEFS = {
    mystery: {
      title: 'Người giải mã bí ẩn',
      subtitle: 'Khám phá tín hiệu bí mật được giấu trong NEXORA.',
      detail: 'Tìm thông điệp bí mật PTOS × NOVAOS trong Cửa hàng tải ứng dụng. Có thể tìm thấy bằng cách khám phá các từ khóa ẩn.',
      reward: 'Mở khóa RUBY EDITION màu đỏ và ứng dụng Đổi màu màn hình.',
      icon: 'fa-user-secret', color: '#e34b66'
    },
    chess34: {
      title: 'Kỳ thủ Ngọc Bích',
      subtitle: 'Đánh bại Bot cờ vua ở cấp độ 3 hoặc cấp độ 4.',
      detail: 'Bật Bot, chọn Cờ Vua đấu Bot, chọn cấp 3 hoặc 4 và giành chiến thắng bằng chiếu hết. Hòa hoặc chơi hai người không tính.',
      reward: 'Mở khóa AMETHYST / JADE EDITION màu tím ngọc bích.',
      icon: 'fa-chess-queen', color: '#a879e8'
    },
    vietnam: {
      title: 'Sắc màu Việt Nam',
      subtitle: 'Tìm ra mật mã VIETNAM trong ô tìm kiếm của Cửa hàng ứng dụng.',
      detail: 'Mở Cửa hàng ứng dụng và nhập từ khóa vietnam vào ô tìm kiếm ứng dụng. Không cần tải ứng dụng nào.',
      reward: 'Mở khóa ứng dụng CHỈNH MÀU MÀN HÌNH để tự chọn màu nhấn và màu nền giao diện NEXORA.',
      icon: 'fa-palette', color: '#34d399'
    }
  };

  function safeStore() { return window.__PTOS_SAFE_STORAGE__ || window.localStorage; }
  function readState() {
    try {
      const parsed = JSON.parse(safeStore().getItem(STORAGE_KEY) || '{}') || {};
      return { mystery: parsed.mystery === true, chess34: parsed.chess34 === true, vietnam: parsed.vietnam === true };
    } catch (_) { return { mystery: false, chess34: false, vietnam: false }; }
  }
  let achievementState = readState();
  window.__NEXORA_ACHIEVEMENT_STATE__ = achievementState;
  window.isNexoraAchievementUnlocked = function (id) {
    return achievementState[id] === true;
  };

  function saveState() {
    try { safeStore().setItem(STORAGE_KEY, JSON.stringify(achievementState)); return true; }
    catch (_) { if (typeof window.showToast === 'function') showToast('Không thể lưu thành tựu trên thiết bị này.'); return false; }
  }
  function updateEditionBadges(theme) {
    const labels = {
      golden: '✦ GOLDEN EDITION · RARE APPEARANCE',
      ruby: '♦ RUBY EDITION · ACHIEVEMENT UNLOCKED',
      amethyst: '✦ AMETHYST / JADE EDITION · ACHIEVEMENT UNLOCKED'
    };
    const label = labels[theme];
    if (!label) return;
    ['nexora-golden-badge', 'nexora-login-golden-badge'].forEach(function (id) {
      const node = document.getElementById(id);
      if (node) node.textContent = label;
    });
  }
  function applyTheme(theme, persist) {
    const allowed = ['standard', 'golden', 'ruby', 'amethyst'];
    if (!allowed.includes(theme)) return false;
    if (theme === 'ruby' && !achievementState.mystery) return false;
    if (theme === 'amethyst' && !achievementState.chess34) return false;
    const root = document.documentElement;
    ['golden', 'white', 'ruby', 'amethyst'].forEach(name => root.classList.remove('nexora-' + name + '-edition'));
    root.setAttribute('data-nexora-edition', theme);
    if (theme !== 'standard') root.classList.add('nexora-' + theme + '-edition');
    window.__NEXORA_EDITION__ = theme;
    window.__NEXORA_GOLDEN_EDITION__ = theme === 'golden';
    window.__NEXORA_WHITE_EDITION__ = false;
    window.__NEXORA_RUBY_EDITION__ = theme === 'ruby';
    window.__NEXORA_AMETHYST_EDITION__ = theme === 'amethyst';
    if (persist !== false && theme !== 'golden') {
      try { safeStore().setItem(THEME_KEY, theme); } catch (_) {}
      window.__NEXORA_THEME_PREFERENCE__ = theme;
    }
    updateEditionBadges(theme);
    const status = document.getElementById('nexora-theme-current-status');
    if (status) status.textContent = 'Đang sử dụng: ' + ({standard:'NEXORA STANDARD · CYAN',golden:'GOLDEN EDITION · GOLD',ruby:'RUBY EDITION · RED',amethyst:'AMETHYST / JADE EDITION · PURPLE'}[theme]);
    return true;
  }
  window.selectNexoraTheme = function (theme) {
    if (!applyTheme(theme, true)) {
      if (typeof window.showToast === 'function') showToast('Bạn chưa mở khóa giao diện này. Hãy hoàn thành thành tựu tương ứng.');
      return;
    }
    renderNexoraThemeChanger();
    if (typeof window.showToast === 'function') showToast('Đã áp dụng giao diện ' + theme.toUpperCase() + ' cho NEXORA OS.');
  };

  function statusChip(done, yes, no) {
    return done
      ? '<span class="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-300"><i class="fa-solid fa-check"></i>' + yes + '</span>'
      : '<span class="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800/80 px-3 py-1 text-[10px] font-black text-slate-400"><i class="fa-solid fa-lock"></i>' + no + '</span>';
  }
  window.renderNexoraAchievements = function () {
    const host = document.getElementById('nexora-achievements-content');
    if (!host) return;
    const cards = Object.keys(ACHIEVEMENT_DEFS).map(function (id, index) {
      const def = ACHIEVEMENT_DEFS[id];
      const done = achievementState[id] === true;
      return `<article class="mb-3 rounded-2xl border ${done ? 'border-emerald-400/30 bg-emerald-950/15' : 'border-slate-700 bg-slate-900/75'} p-4 sm:p-5">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-xl border" style="color:${def.color};border-color:${def.color}55;background:${def.color}16"><i class="fa-solid ${def.icon}"></i></div>
          <div class="min-w-0 flex-1"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-[9px] tracking-[.18em] font-black text-slate-500">THÀNH TỰU ${index + 1}</span>${statusChip(done, 'ĐÃ MỞ KHÓA', 'CHƯA ĐẠT')}</div>
            <h3 class="mt-1 text-base font-black text-white">${def.title}</h3><p class="mt-1 text-xs text-slate-300">${def.subtitle}</p>
            <p class="mt-3 text-[11px] leading-relaxed text-slate-400">${def.detail}</p>
            <div class="mt-3 rounded-xl border border-slate-700/80 bg-slate-950/50 p-3"><div class="text-[9px] font-black tracking-widest text-amber-300">PHẦN THƯỞNG</div><p class="mt-1 text-[11px] ${done ? 'text-emerald-200' : 'text-slate-400'}">${def.reward}</p></div>
          </div>
        </div>
      </article>`;
    }).join('');
    const count = Number(achievementState.mystery) + Number(achievementState.chess34) + Number(achievementState.vietnam);
    host.innerHTML = `<div class="mb-4 grid grid-cols-2 gap-3"><div class="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3"><div class="text-[9px] font-black tracking-widest text-amber-300">TIẾN ĐỘ</div><div class="mt-1 text-2xl font-black text-white tabular-nums">${count}<span class="text-sm text-slate-500"> / 3</span></div><div class="mt-2 h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400" style="width:${count / 3 * 100}%"></div></div></div><div class="rounded-xl border border-slate-700 bg-slate-900/70 p-3"><div class="text-[9px] font-black tracking-widest text-slate-400">PHẦN THƯỞNG ĐÃ MỞ</div><div class="mt-2 text-xs font-bold text-rose-300">${achievementState.mystery ? '♦ Ruby' : '🔒 Ruby'}</div><div class="mt-1 text-xs font-bold text-violet-300">${achievementState.chess34 ? '✦ Tím Ngọc Bích' : '🔒 Tím Ngọc Bích'}</div><div class="mt-1 text-xs font-bold text-emerald-300">${achievementState.vietnam ? '✓ Chỉnh màu' : '🔒 Chỉnh màu'}</div></div></div>${cards}<div class="grid grid-cols-1 sm:grid-cols-2 gap-2"><button type="button" onclick="toggleApp('app-theme-changer')" ${achievementState.mystery ? '' : 'disabled'} class="w-full rounded-xl px-4 py-3 text-xs font-black ${achievementState.mystery ? 'bg-gradient-to-r from-rose-600 to-violet-700 text-white hover:brightness-110' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}"><i class="fa-solid fa-palette mr-2"></i>${achievementState.mystery ? 'MỞ ỨNG DỤNG ĐỔI MÀU' : 'ĐẠT THÀNH TỰU 1 ĐỂ MỞ ĐỔI MÀU'}</button><button type="button" onclick="toggleApp('app-color-studio')" ${achievementState.vietnam ? '' : 'disabled'} class="w-full rounded-xl px-4 py-3 text-xs font-black ${achievementState.vietnam ? 'bg-gradient-to-r from-emerald-600 to-cyan-700 text-white hover:brightness-110' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}"><i class="fa-solid fa-swatchbook mr-2"></i>${achievementState.vietnam ? 'MỞ ỨNG DỤNG CHỈNH MÀU' : 'NHẬP VIETNAM ĐỂ MỞ CHỈNH MÀU'}</button></div>`;
  };

  window.renderNexoraThemeChanger = function () {
    const host = document.getElementById('nexora-theme-changer-content');
    if (!host) return;
    const current = document.documentElement.getAttribute('data-nexora-edition') || 'standard';
    const options = [
      {id:'standard', name:'NEXORA STANDARD', label:'Xanh Cyan', color:'#38bdf8', desc:'Giao diện mặc định của NEXORA OS.', unlocked:true},
      {id:'ruby', name:'RUBY EDITION', label:'Đỏ Hồng Ngọc', color:'#e34b66', desc:'Phần thưởng khi giải mã bí ẩn đầu tiên.', unlocked:achievementState.mystery},
      {id:'amethyst', name:'AMETHYST / JADE EDITION', label:'Tím Ngọc Bích', color:'#a879e8', desc:'Phần thưởng khi thắng Bot cờ vua cấp 3 hoặc 4.', unlocked:achievementState.chess34}
    ];
    host.innerHTML = `<div id="nexora-theme-current-status" class="mb-4 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-xs font-bold text-cyan-200">Đang sử dụng: ${current.toUpperCase()}</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${options.map(opt => `<article class="rounded-2xl border ${current === opt.id ? 'border-cyan-300/50 bg-slate-800/90' : 'border-slate-700 bg-slate-900/70'} p-4"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-xl border flex items-center justify-center text-xl" style="color:${opt.color};border-color:${opt.color}66;background:${opt.color}18;box-shadow:0 0 25px ${opt.color}22"><i class="fa-solid fa-sparkles"></i></div><div class="min-w-0"><h3 class="text-xs font-black text-white">${opt.name}</h3><p class="text-[10px]" style="color:${opt.color}">${opt.label}</p></div></div><p class="mt-3 min-h-10 text-[11px] leading-relaxed text-slate-400">${opt.desc}</p><button type="button" ${opt.unlocked ? `onclick="selectNexoraTheme('${opt.id}')"` : 'disabled'} class="mt-3 w-full rounded-xl px-3 py-2.5 text-[10px] font-black ${opt.unlocked ? 'text-white hover:brightness-110' : 'cursor-not-allowed bg-slate-800 text-slate-500'}" style="${opt.unlocked ? `background:linear-gradient(110deg,${opt.color}bb,${opt.color})` : ''}">${opt.unlocked ? (current === opt.id ? 'ĐANG SỬ DỤNG' : 'ÁP DỤNG GIAO DIỆN') : '<i class="fa-solid fa-lock mr-1"></i>CHƯA MỞ KHÓA'}</button></article>`).join('')}</div><div class="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3"><div class="text-[10px] font-black text-amber-300">GOLDEN EDITION · 10% MỖI LẦN KHỞI ĐỘNG</div><p class="mt-1 text-[11px] leading-relaxed text-slate-400">Mỗi lần mở NEXORA, hệ thống quay độc lập với xác suất 10% để xuất hiện Golden Edition. Kết quả từng lần là ngẫu nhiên nên có thể không xuất hiện trong nhiều lượt hoặc hiếm khi xuất hiện liên tiếp. Ứng dụng này không thể chọn cưỡng bức Golden Edition.</p></div><button type="button" onclick="toggleApp('app-achievements')" class="mt-4 w-full rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-[10px] font-black text-slate-200 hover:bg-slate-700"><i class="fa-solid fa-trophy mr-2"></i>XEM THÀNH TỰU</button>`;
  };

  const COLOR_STUDIO_KEY = 'nexora_color_studio_settings_v1';
  const COLOR_DEFAULTS = { primary:'#22d3ee', secondary:'#818cf8', tint:'#0b1730' };
  const COLOR_PRESETS = {
    ocean:{primary:'#22d3ee',secondary:'#818cf8',tint:'#0b1730'},
    emerald:{primary:'#34d399',secondary:'#14b8a6',tint:'#09251f'},
    sunset:{primary:'#fb7185',secondary:'#f59e0b',tint:'#291522'},
    violet:{primary:'#c084fc',secondary:'#818cf8',tint:'#1b1230'},
    crimson:{primary:'#fb7185',secondary:'#e11d48',tint:'#260c18'}
  };
  function validHex(value, fallback) { return /^#[0-9a-f]{6}$/i.test(String(value || '')) ? String(value) : fallback; }
  function readColorStudioSettings() {
    try {
      const parsed = JSON.parse(safeStore().getItem(COLOR_STUDIO_KEY) || '{}') || {};
      return {primary:validHex(parsed.primary,COLOR_DEFAULTS.primary),secondary:validHex(parsed.secondary,COLOR_DEFAULTS.secondary),tint:validHex(parsed.tint,COLOR_DEFAULTS.tint)};
    } catch (_) { return Object.assign({},COLOR_DEFAULTS); }
  }
  function applyNexoraCustomColors(colors, persist) {
    const value = {primary:validHex(colors.primary,COLOR_DEFAULTS.primary),secondary:validHex(colors.secondary,COLOR_DEFAULTS.secondary),tint:validHex(colors.tint,COLOR_DEFAULTS.tint)};
    const root = document.documentElement;
    root.style.setProperty('--nexora-user-primary',value.primary);
    root.style.setProperty('--nexora-user-secondary',value.secondary);
    root.style.setProperty('--nexora-user-tint',value.tint);
    root.classList.add('nexora-custom-colors');
    let style = document.getElementById('nexora-user-color-studio-style');
    if (!style) { style=document.createElement('style'); style.id='nexora-user-color-studio-style'; document.head.appendChild(style); }
    style.textContent = `
      html.nexora-custom-colors #dock-bar { border-color: color-mix(in srgb,var(--nexora-user-primary) 48%,transparent)!important; box-shadow:0 12px 35px color-mix(in srgb,var(--nexora-user-primary) 14%,transparent)!important; }
      html.nexora-custom-colors #dock-bar .dock-icon { border-color:color-mix(in srgb,var(--nexora-user-primary) 48%,transparent)!important; }
      html.nexora-custom-colors .ptos-window-chrome { background:linear-gradient(105deg,color-mix(in srgb,var(--nexora-user-primary) 30%,#0b1222),color-mix(in srgb,var(--nexora-user-secondary) 28%,#0b1222))!important; border-color:color-mix(in srgb,var(--nexora-user-primary) 48%,transparent)!important; }
      html.nexora-custom-colors .ptos-store-btn { background:linear-gradient(105deg,var(--nexora-user-primary),var(--nexora-user-secondary))!important; border-color:color-mix(in srgb,var(--nexora-user-primary) 58%,white)!important; }
      html.nexora-custom-colors #app-drawer-panel { border-color:color-mix(in srgb,var(--nexora-user-primary) 42%,transparent)!important; background-color:color-mix(in srgb,var(--nexora-user-tint) 78%,#020617)!important; }
      html.nexora-custom-colors #app-achievements>section,html.nexora-custom-colors #app-theme-changer>section,html.nexora-custom-colors #app-color-studio>section { border-color:color-mix(in srgb,var(--nexora-user-primary) 40%,#334155)!important; }
      html.nexora-custom-colors #app-achievements header,html.nexora-custom-colors #app-theme-changer header,html.nexora-custom-colors #app-color-studio header { background:linear-gradient(105deg,color-mix(in srgb,var(--nexora-user-primary) 28%,#0b1222),color-mix(in srgb,var(--nexora-user-secondary) 28%,#0b1222))!important; }
      html.nexora-custom-colors #nexora-welcome-card { border-color:color-mix(in srgb,var(--nexora-user-primary) 45%,#334155)!important; }
    `;
    if (persist) {
      try { safeStore().setItem(COLOR_STUDIO_KEY,JSON.stringify(value)); }
      catch (_) { if (typeof window.showToast==='function') showToast('Không thể lưu bảng màu trên thiết bị này.'); }
    }
    window.__NEXORA_CUSTOM_COLORS__=value;
    return value;
  }
  window.setNexoraColorPreset = function(name) {
    const preset=COLOR_PRESETS[name]; if(!preset)return;
    const host=document.getElementById('nexora-color-studio-content');
    if(host) ['primary','secondary','tint'].forEach(key=>{const input=host.querySelector('[data-color-field="'+key+'"]');if(input)input.value=preset[key];});
    applyNexoraCustomColors(preset,false);
  };
  window.saveNexoraCustomColors = function() {
    const host=document.getElementById('nexora-color-studio-content'); if(!host)return;
    const colors={}; ['primary','secondary','tint'].forEach(key=>{colors[key]=host.querySelector('[data-color-field="'+key+'"]')?.value||COLOR_DEFAULTS[key];});
    applyNexoraCustomColors(colors,true);
    if(typeof window.showToast==='function')showToast('Đã lưu màu tùy chỉnh cho NEXORA OS.');
  };
  window.resetNexoraCustomColors = function() {
    try { safeStore().removeItem(COLOR_STUDIO_KEY); } catch (_) {}
    const root=document.documentElement; root.classList.remove('nexora-custom-colors');
    ['--nexora-user-primary','--nexora-user-secondary','--nexora-user-tint'].forEach(key=>root.style.removeProperty(key));
    document.getElementById('nexora-user-color-studio-style')?.remove(); window.__NEXORA_CUSTOM_COLORS__=null;
    window.renderNexoraColorStudio(); if(typeof window.showToast==='function')showToast('Đã khôi phục màu NEXORA mặc định.');
  };
  window.renderNexoraColorStudio = function() {
    const host=document.getElementById('nexora-color-studio-content'); if(!host)return;
    if(!achievementState.vietnam){host.innerHTML='<div class="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">Ứng dụng đang khóa. Nhập <b class="text-emerald-300">vietnam</b> trong ô tìm kiếm của Cửa hàng ứng dụng để mở khóa.</div>';return;}
    const colors=window.__NEXORA_CUSTOM_COLORS__||readColorStudioSettings();
    const fields=[{key:'primary',label:'Màu nhấn chính',hint:'Viền, điểm nhấn và nút'},{key:'secondary',label:'Màu nhấn phụ',hint:'Chuyển sắc và chi tiết'},{key:'tint',label:'Màu nền phụ',hint:'Tông nền của một số bảng'}];
    const presetLabels={ocean:'Đại dương',emerald:'Ngọc lục bảo',sunset:'Hoàng hôn',violet:'Tím',crimson:'Đỏ ruby'};
    host.innerHTML=`<div class="rounded-2xl border border-emerald-300/20 bg-slate-950/70 p-4 mb-4"><div class="text-[9px] tracking-[.2em] font-black text-emerald-300">LIVE COLOR WORKSPACE</div><h3 class="mt-1 text-base font-black text-white">Tùy chỉnh bảng màu NEXORA</h3><p class="mt-1 text-[11px] text-slate-400">Chọn màu để xem trước trực tiếp, sau đó lưu để áp dụng ở lần mở sau.</p></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${fields.map(item=>`<label class="block rounded-xl border border-slate-700 bg-slate-900/90 p-3"><span class="block text-xs font-bold text-white">${item.label}</span><span class="block mt-1 text-[10px] text-slate-400">${item.hint}</span><input type="color" data-color-field="${item.key}" value="${colors[item.key]}" class="mt-3 w-full h-12 rounded-lg cursor-pointer bg-slate-950 border border-slate-700 p-1"></label>`).join('')}</div><div class="mt-4 rounded-2xl border border-slate-700 bg-slate-950/75 p-4"><div class="text-[9px] font-black tracking-widest text-slate-400 mb-3">BẢNG MÀU NHANH</div><div class="grid grid-cols-2 sm:grid-cols-5 gap-2">${Object.keys(COLOR_PRESETS).map(name=>`<button type="button" onclick="setNexoraColorPreset('${name}')" class="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 p-2 text-[10px] font-bold text-slate-200">${presetLabels[name]}</button>`).join('')}</div></div><div class="mt-4 flex flex-wrap gap-2"><button type="button" onclick="saveNexoraCustomColors()" class="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-700 px-4 py-3 text-xs font-black text-white"><i class="fa-solid fa-floppy-disk mr-2"></i>LƯU BẢNG MÀU</button><button type="button" onclick="resetNexoraCustomColors()" class="rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-xs font-black text-slate-200">KHÔI PHỤC</button></div>`;
    host.querySelectorAll('[data-color-field]').forEach(input=>input.addEventListener('input',function(){const next={};['primary','secondary','tint'].forEach(key=>{next[key]=host.querySelector('[data-color-field="'+key+'"]')?.value||COLOR_DEFAULTS[key];});applyNexoraCustomColors(next,false);}));
  };
  try { if(safeStore().getItem(COLOR_STUDIO_KEY)) applyNexoraCustomColors(readColorStudioSettings(),false); } catch (_) {}

  window.unlockNexoraAchievement = function (id) {
    if (!Object.prototype.hasOwnProperty.call(ACHIEVEMENT_DEFS, id) || achievementState[id]) return false;
    achievementState[id] = true;
    window.__NEXORA_ACHIEVEMENT_STATE__ = achievementState;
    saveState();
    const rewardTheme = id === 'mystery' ? 'ruby' : id === 'chess34' ? 'amethyst' : null;
    if (rewardTheme) applyTheme(rewardTheme, true);
    if (typeof window.showToast === 'function') {
      const messages = {
        mystery: 'THÀNH TỰU MỚI! Đã mở RUBY EDITION và ứng dụng Đổi màu màn hình.',
        chess34: 'THÀNH TỰU MỚI! Đã mở AMETHYST / JADE EDITION màu tím ngọc bích.',
        vietnam: 'THÀNH TỰU MỚI! Đã mở ứng dụng CHỈNH MÀU MÀN HÌNH.'
      };
      showToast(messages[id] || 'Đã mở khóa thành tựu NEXORA.');
    }
    const achievementsApp = document.getElementById('app-achievements');
    if (achievementsApp && !achievementsApp.classList.contains('hidden')) renderNexoraAchievements();
    const themeApp = document.getElementById('app-theme-changer');
    if (themeApp && !themeApp.classList.contains('hidden')) renderNexoraThemeChanger();
    const colorStudioApp = document.getElementById('app-color-studio');
    if (colorStudioApp && !colorStudioApp.classList.contains('hidden')) renderNexoraColorStudio();
    const drawer = document.getElementById('app-drawer-panel');
    if (drawer && drawer.classList.contains('open') && typeof window.renderAppDrawerGrid === 'function') renderAppDrawerGrid();
    const store = document.getElementById('app-download-center');
    if (store && !store.classList.contains('hidden') && typeof window.renderPTOSDownloadStore === 'function') renderPTOSDownloadStore();
    return true;
  };

  // Re-apply the saved theme (or the boot-time independent 10% Golden roll) after achievement state is normalized.
  document.addEventListener('DOMContentLoaded', function () {
    const bootTheme = document.documentElement.getAttribute('data-nexora-edition') || 'standard';
    if (bootTheme === 'ruby' && !achievementState.mystery) applyTheme('standard', false);
    if (bootTheme === 'amethyst' && !achievementState.chess34) applyTheme('standard', false);
    if (document.getElementById('nexora-achievements-content')) renderNexoraAchievements();
  }, { once: true });
})();
