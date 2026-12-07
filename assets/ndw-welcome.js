(() => {
  'use strict';
  const root = document.querySelector('#root');
  if (!root) return;
  const desktop = matchMedia('(min-width: 48rem)');
  const base = '/assets/ndw-welcome-';
  const play = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.8v12.4l10-6.2z" fill="currentColor"/></svg>`;
  function attach() {
    const shell = root.querySelector('#top .ndw-shell');
    if (!shell) return;
    const current = shell.querySelector('.ndw-welcome');
    if (!/^en(?:-|$)/i.test(document.documentElement.lang)) {
      if (current) current.remove();
      return;
    }
    if (current || !shell.querySelector('.ndw-grid')) return;
    const panel = document.createElement('aside');
    panel.className = 'ndw-welcome';
    panel.setAttribute('aria-label', 'Next Day Webs studio introduction');
    panel.innerHTML = `
      <div class="ndw-welcome-screen" id="ndw-welcome-screen">
        <picture aria-hidden="true">
          <source media="(min-width: 48rem)" srcset="${base}desktop.webp">
          <img src="${base}mobile.webp" width="540" height="960" alt="" decoding="async">
        </picture>
        <button class="ndw-welcome-play" type="button" aria-controls="ndw-welcome-screen" aria-label="Play the Next Day Webs welcome film">${play}<span>Watch the intro</span></button>
      </div>
      <p class="ndw-welcome-caption"><span aria-hidden="true">NDW STUDIO</span><span>Website and ad examples</span></p>
    `;
    const screen = panel.querySelector('.ndw-welcome-screen');
    const button = panel.querySelector('button');
    shell.querySelector('.ndw-grid').before(panel);
    button.addEventListener('click', () => {
      let media = screen.querySelector('video');
      if (media) return;
      const cut = desktop.matches ? 'desktop' : 'mobile';
      panel.dataset.cut = cut;
      media = document.createElement('video');
      media.controls = true;
      media.playsInline = true;
      media.setAttribute('playsinline', '');
      media.setAttribute('aria-label', 'Next Day Webs welcome film. A showcase of websites and short-form ads.');
      media.tabIndex = 0;
      media.poster = base + cut + '.webp';
      media.preload = 'none';
      media.src = base + cut + '.mp4';
      const onError = () => {
        if (!media.isConnected) return;
        media.remove();
        panel.removeAttribute('data-cut');
        button.hidden = false;
        button.focus({preventScroll: true});
        const caption = panel.querySelector('.ndw-welcome-caption');
        if (!caption.querySelector('a')) {
          const link = document.createElement('a');
          link.href = base + cut + '.mp4';
          link.textContent = 'Open the film directly';
          caption.append(link);
        }
      };
      media.addEventListener('error', onError, {once: true});
      const track = document.createElement('track');
      track.kind = 'captions';
      track.label = 'English';
      track.srclang = 'en';
      track.src = base + 'en.vtt';
      track.default = true;
      media.append(track);
      screen.append(media);
      button.hidden = true;
      if (panel.querySelector('.ndw-welcome-caption a')) panel.querySelector('.ndw-welcome-caption a').remove();
      const playback = media.play();
      if (playback) playback.catch(() => {}); // Native controls provide a direct retry.
      media.focus({preventScroll: true});
      if (!desktop.matches) {
        requestAnimationFrame(() => {
          if (media.getBoundingClientRect().top < 60 ||
              media.getBoundingClientRect().bottom > window.innerHeight - 68) {
            media.scrollIntoView({block: 'center', behavior: 'instant'});
          }
        });
      }
    });
  }
  const observer = new MutationObserver(attach);
  observer.observe(root, {childList: true, subtree: true});
  observer.observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  attach();
})();
