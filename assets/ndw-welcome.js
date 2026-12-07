(() => {
  'use strict';
  const root = document.querySelector('#root');
  if (!root) return;

  const wide = matchMedia('(min-width: 48rem)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const base = '/assets/ndw-welcome-';
  const ui = {
    play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    pause:'<path d="M9 6H6v12h3zm9 0h-3v12h3z" fill="currentColor"/>',
    replay:'<path d="M4 12a8 8 0 1 1 2.4 5.7M4 6v6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    sound:'<path d="M11 5 7 9H3v6h4l4 4zM15 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    mute:'<path d="M11 5 7 9H3v6h4l4 4zm5 5 4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const update = (btn, icon, label) => {
    btn.querySelector('svg').innerHTML = ui[icon];
    btn.querySelector('span').textContent = label;
  };

  function attach() {
    const shell = root.querySelector('#top .ndw-shell');
    if (!shell) return;
    const current = shell.querySelector('.ndw-welcome');
    if (!/^en(?:-|$)/i.test(document.documentElement.lang)) { current?.remove(); return; }
    if (current || !shell.querySelector('.ndw-grid')) return;
    const panel = document.createElement('aside');
    panel.className = 'ndw-welcome';
    panel.setAttribute('aria-label','Next Day Webs welcome film');
    const cut = wide.matches ? 'desktop' : 'mobile';
    panel.dataset.cut = cut;
    const svg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"></svg>';
    panel.innerHTML = `
      <div class="ndw-welcome-screen" id="ndw-welcome-screen">
        <picture aria-hidden="true">
          <source media="(min-width: 48rem)" srcset="${base}desktop.webp">
          <img src="${base}mobile.webp" width="720" height="1280" alt="" decoding="async" fetchpriority="high">
        </picture>
      </div>
      <div class="ndw-welcome-bar">
        <p class="ndw-welcome-caption"><span>NDW STUDIO</span><span>16-second introduction</span></p>
        <div class="ndw-welcome-controls" aria-label="Welcome film controls">
          <button type="button" aria-controls="ndw-welcome-screen" data-control="play">${svg}<span></span></button>
          <button type="button" aria-controls="ndw-welcome-screen" data-control="sound">${svg}<span></span></button>
        </div>
      </div>
    `;
    // Mobile leads with film. Desktop lays the same hero alongside the heading.
    shell.prepend(panel);
    const screen = panel.querySelector('.ndw-welcome-screen');
    const play = panel.querySelector('[data-control="play"]');
    const sound = panel.querySelector('[data-control="sound"]');
    let video;
    let soundHeard = false;
    let starting = false;
    function sync() {
      const paused = !video || video.paused || video.ended;
      const ended = Boolean(video?.ended);
      update(play, ended ? 'replay' : paused ? 'play' : 'pause', ended ? 'Replay' : paused ? 'Play' : 'Pause');
      update(sound, video && !video.muted ? 'mute' : 'sound', video && !video.muted ? 'Mute' : 'Play with sound');
    }
    function mount(auto) {
      if (video) return video;
      // Pick exactly one file. Never set a source before configuring iOS-safe mute and inline playback.
      const v = document.createElement('video');
      v.setAttribute('playsinline','');
      v.playsInline = true;
      v.setAttribute('muted','');
      v.defaultMuted = true;
      v.muted = true;
      v.autoplay = auto;
      v.preload = auto ? 'auto' : 'metadata';
      v.poster = base + cut + '.webp';
      v.setAttribute('aria-label','Next Day Webs: websites and short-form video ads');
      const captions = document.createElement('track');
      captions.kind = 'captions';
      captions.srclang = 'en';
      captions.label = 'English';
      captions.src = base + 'en.vtt';
      captions.default = true;
      v.append(captions);
      for (const event of ['playing','pause','ended','volumechange','loadedmetadata']) v.addEventListener(event,sync);
      v.addEventListener('error', () => {
        if (video !== v) return;
        video = undefined;
        v.remove();
        sync();
        if (!panel.querySelector('.ndw-welcome-caption a')) {
          const a = document.createElement('a');
          a.href = base + cut + '.mp4';
          a.textContent = 'Open film';
          panel.querySelector('.ndw-welcome-caption').append(a);
        }
      });
      video = v;
      screen.append(v);
      v.src = base + cut + '.mp4';
      return v;
    }
    function start(v, direct = false) {
      if (!v || (starting && !direct)) return;
      starting = true;
      const done = () => { starting = false; sync(); };
      try { Promise.resolve(v.play()).then(done,done); }
      catch { done(); }
    }
    play.addEventListener('click', () => {
      const v = mount(false);
      if (!v.paused && !v.ended) { v.pause(); sync(); return; }
      if (v.ended) v.currentTime = 0;
      start(v,true);
    });
    sound.addEventListener('click', () => {
      const v = mount(false);
      if (!v.muted) { v.muted = true; sync(); return; }
      if (v.ended || (!soundHeard && v.currentTime > 0.7)) v.currentTime = 0;
      v.muted = false;
      soundHeard = true;
      sync();
      start(v,true);
    });
    sync();
    if (!reduced.matches && !navigator.connection?.saveData) start(mount(true));
    // If motion is switched off while autoplaying, stop without forcing audio preferences.
    const preferenceChanged = e => { if (e.matches && video?.muted) video.pause(); };
    reduced.addEventListener?.('change',preferenceChanged);
  }

  new MutationObserver(attach).observe(root,{childList:true,subtree:true});
  new MutationObserver(attach).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  attach();
})();
