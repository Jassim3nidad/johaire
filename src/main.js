const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
const isMobile = matchMedia('(max-width: 900px)');
let manualReduced = false;
let reduced = prefersReduced.matches;
let ledger;
let ledgerStarted = false;
let frame = 0;
let lastTime = 0;
let scrollProgress = 0;
let targetProgress = 0;
let currentStory = -2;
let videoReady = false;
let videoLoading = false;
let mediaManifest;
let videoObjectUrl;
const hero = $('.hero');
const stage = $('.hero-stage');
const video = $('.hero-video');
const portrait = $('.portrait-wrap');
const orbitForeground = $('.orbit-foreground');
const orbitPoster = $('.orbit-poster');
const intros = $$('.hero-intro');
const stories = $$('.hero-story');
const core = $('.core-sections');
const visual = $('.ledger-visual');
const menu = $('#navigation');
const menuButton = $('.menu-toggle');
const motionButton = $('.motion-toggle');
const header = $('.site-header');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menu.classList.remove('is-open');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    closeMenu(); menuButton.focus();
  }
});
$$('a[href^="#"]').forEach(link => link.addEventListener('click', () => closeMenu()));

function resetHero() {
  intros.forEach(el => { el.style.opacity = ''; el.style.filter = ''; el.inert = false; });
  portrait.style.transform = '';
  portrait.style.opacity = '';
  orbitForeground.style.opacity = '';
  orbitPoster.style.opacity = '';
  stories.forEach(el => { el.style.opacity = ''; el.style.visibility = ''; el.style.transform = ''; el.removeAttribute('aria-hidden'); });
  currentStory = -2;
}
function applyMotion() {
  reduced = prefersReduced.matches || manualReduced;
  document.documentElement.classList.toggle('motion-reduced', reduced);
  motionButton.setAttribute('aria-pressed', String(reduced));
  motionButton.setAttribute('aria-label', reduced ? 'Enable motion' : 'Reduce motion');
  motionButton.innerHTML = reduced ? 'Motion off <span aria-hidden="true">▶</span>' : 'Motion on <span aria-hidden="true">Ⅱ</span>';
  resetHero();
  if (reduced && ledger) { ledger.dispose(); ledger = null; ledgerStarted = false; }
  $('.ledger-fallback').style.opacity = ledger ? '0' : '1';
  $('.ledger-controls').hidden = !ledger;
  syncVideoMode();
  schedule();
}
motionButton.addEventListener('click', () => {
  // A user choice can turn motion off; OS reduced motion remains authoritative.
  manualReduced = !reduced;
  if (prefersReduced.matches) {
    motionButton.textContent = 'Reduced motion follows your device';
    return;
  }
  applyMotion();
});
prefersReduced.addEventListener('change', applyMotion);
isMobile.addEventListener('change', () => { resetHero(); closeMenu(); syncVideoMode(); schedule(); });

function syncVideoMode() {
  const active = videoReady && !reduced && !isMobile.matches && !navigator.connection?.saveData;
  stage.classList.toggle('orbit-active', active);
  video.classList.toggle('is-ready', active);
  video.pause();
  if (!reduced && !isMobile.matches) enableVideo();
}

function enableVideo() {
  if (videoReady || videoLoading || video.getAttribute('src') || reduced || isMobile.matches || navigator.connection?.saveData) return;
  videoLoading = true;
  mediaManifest ??= fetch('/media.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {});
  mediaManifest.then(async media => {
    if (!media.heroVideo || reduced || isMobile.matches || navigator.connection?.saveData) return;
    // The private hosting proxy can expose a zero-length seekable range for HTTP
    // media. Load the complete small file once, then seek within an in-memory Blob.
    // This does not depend on the server honoring HTTP Range requests.
    const response = await fetch(media.heroVideo);
    if (!response.ok) throw new Error('Orbit video could not be loaded');
    const data = await response.blob();
    videoObjectUrl = URL.createObjectURL(new Blob([data], { type: 'video/mp4' }));
    video.src = videoObjectUrl;
    video.preload = 'auto';
    if (media.heroPoster) video.poster = media.heroPoster;
    video.load();
  }).catch(() => {}).finally(() => { videoLoading = false; });
}
video.addEventListener('loadeddata', () => {
  videoReady = Number.isFinite(video.duration) && video.duration > 0;
  syncVideoMode();
  schedule();
});
video.addEventListener('error', () => {
  videoReady = false;
  stage.classList.remove('orbit-active');
  video.classList.remove('is-ready');
  portrait.style.opacity = '';
  if (videoObjectUrl) { URL.revokeObjectURL(videoObjectUrl); videoObjectUrl = undefined; }
  schedule();
});
video.addEventListener('seeked', schedule);

function renderHero() {
  if (reduced || isMobile.matches) return;
  const p = scrollProgress;
  const introOpacity = videoReady ? clamp(1 - (p - .035) / .08) : clamp(1 - p / .105);
  intros.forEach(el => {
    el.style.opacity = introOpacity;
    el.style.filter = 'none';
    el.inert = introOpacity < .05;
  });
  const windows = videoReady
    ? [[.18, .36], [.38, .55], [.59, .77], [.79, .955]]
    : [[.13, .345], [.345, .56], [.56, .775], [.775, .99]];
  const storyIndex = windows.findIndex(([start, end]) => p >= start && p <= end);
  stories.forEach((el, index) => {
    const [start, end] = windows[index];
    const opacity = clamp((p - start) / .03) * clamp((end - p) / .03);
    el.style.opacity = opacity;
    el.style.visibility = opacity > .001 ? 'visible' : 'hidden';
    el.style.transform = `translateY(calc(-45% + ${(1 - opacity) * 18}px))`;
    if (currentStory !== storyIndex) el.setAttribute('aria-hidden', String(index !== storyIndex));
  });
  currentStory = storyIndex;
  // Still-image choreography stays separate from the optional true orbit footage.
  const segment = clamp((p - .11) / .215, 0, 3.99);
  const position = Math.floor(segment);
  const frac = segment - position;
  const side = position % 2 === 0 ? -1 : 1;
  const easeOut = frac > .84 && position < 3 ? 1 - 2 * ((frac - .84) / .16) : 1;
  const shift = side * easeOut * clamp(p / .15) * 21;
  portrait.style.transform = videoReady ? 'none' : `translateX(${shift}vw) scale(${1 - clamp(p / .12) * .07})`;
  portrait.style.opacity = videoReady ? String(clamp(1 - p / .04)) : '1';
  orbitForeground.style.opacity = String(introOpacity);
  orbitPoster.style.opacity = String(clamp(1 - (p - .12) / .035));
  if (videoReady && !video.seeking) {
    // Hold the matching first-frame foreground until the live title has faded.
    const time = clamp((p - .12) / .88) * Math.max(0, video.duration - .045);
    if (Math.abs(video.currentTime - time) > .035) video.currentTime = time;
  }
  $('.hero-progress span').style.width = `${p * 100}%`;
}

async function loadLedger() {
  if (ledgerStarted || reduced || navigator.connection?.saveData) return;
  ledgerStarted = true;
  try {
    const { initLedger } = await import('./ledger.js');
    if (reduced) { ledgerStarted = false; return; }
    ledger = initLedger($('#ledger-canvas'));
    if (ledger) {
      $('.ledger-fallback').style.opacity = '0';
      $('.ledger-controls').hidden = false;
    }
  } catch { ledger = null; }
}
$('#ledger-canvas').addEventListener('ledgerunavailable', () => {
  ledger?.dispose(); ledger = null;
  $('.ledger-fallback').style.opacity = '1';
  $('.ledger-controls').hidden = true;
});
$$('[data-rotate]').forEach(button => button.addEventListener('click', () => ledger?.rotate(Number(button.dataset.rotate) * .35)));

function renderCore() {
  const rect = core.getBoundingClientRect();
  const visible = rect.top < innerHeight && rect.bottom > 0;
  if (visible) loadLedger();
  if (isMobile.matches) {
    visual.style.transform = '';
    visual.style.opacity = '1';
    ledger?.setProgress(.12);
    return;
  }
  const services = $('#services').getBoundingClientRect();
  const cases = $('#case-studies').getBoundingClientRect();
  // Finish crossing the page before the next heading enters the reading area.
  const intoServices = clamp((innerHeight - services.top) / (innerHeight * .7));
  const intoCases = clamp((innerHeight - cases.top) / (innerHeight * .7));
  const leftness = reduced ? 0 : intoServices * (1 - intoCases);
  visual.style.transform = `translateX(${-leftness * 108}%)`;
  visual.style.opacity = clamp((rect.bottom - innerHeight * .25) / (innerHeight * .6));
  const progress = clamp((innerHeight * .25 - rect.top) / Math.max(1, rect.height - innerHeight));
  if (visible) {
    ledger?.setProgress(progress);
    ledger?.setPulse(Math.max(Math.sin(intoServices * Math.PI), Math.sin(intoCases * Math.PI)));
  }
}

function tick(time) {
  frame = 0;
  const dt = Math.min(64, time - (lastTime || time - 16));
  lastTime = time;
  const rect = hero.getBoundingClientRect();
  targetProgress = clamp(-rect.top / Math.max(1, hero.offsetHeight - innerHeight));
  scrollProgress += (targetProgress - scrollProgress) * (1 - Math.exp(-dt / 85));
  if (Math.abs(scrollProgress - targetProgress) < .0001) scrollProgress = targetProgress;
  renderHero(); renderCore();
  header.classList.toggle('scrolled', scrollY > 35);
  const hideHeader = videoReady && !reduced && !isMobile.matches
    && scrollProgress > .035 && rect.bottom > header.offsetHeight;
  header.classList.toggle('is-orbit-hidden', hideHeader);
  header.inert = hideHeader;
  if (!reduced && !isMobile.matches && Math.abs(scrollProgress - targetProgress) > .0001) schedule();
}
function schedule() { if (!frame) frame = requestAnimationFrame(tick); }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule, { passive: true });
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      $$('#navigation a').forEach(a => {
        if (a.hash === `#${entry.target.id}`) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
  });
}, { rootMargin: '-15% 0px -55% 0px' });
$$('.content-section, #contact').forEach(el => observer.observe(el));
$$('details').forEach(el => el.addEventListener('toggle', schedule));
$('#year').textContent = new Date().getFullYear();
applyMotion(); enableVideo();
