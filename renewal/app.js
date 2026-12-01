const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection?.saveData;
const hero = document.querySelector('.hero');
if (hero) {
  const video = hero.querySelector('video');
  const button = document.querySelector('#motion');
  const heroCount = 3;
  let choice = Math.floor(Math.random() * heroCount) + 1;
  let userPaused = reduceMotion || saveData;
  function loadHero() {
    video.poster = `assets/hero-${choice}.webp`;
    video.src = `assets/hero-${choice}.mp4`;
  }
  loadHero();
  function label() { button.textContent = video.paused ? 'Play video ▶' : 'Pause video Ⅱ'; }
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  const play = () => video.play().catch(label);
  label();
  button.addEventListener('click', () => {
    userPaused = !video.paused;
    if (userPaused) video.pause(); else play();
  });
  let scheduled = false;
  function update() {
    const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / (innerHeight * .85)));
    hero.querySelector('.hero-media').style.opacity = 1 - progress;
    if (progress === 1 || document.hidden) video.pause();
    else if (!userPaused && video.paused) play();
    scheduled = false;
  }
  addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }, { passive: true });
  document.addEventListener('visibilitychange', update);
  video.addEventListener('ended', () => {
    choice = (choice % heroCount) + 1;
    loadHero();
    update();
  });
  update();
}

function youtubeFrame(id) {
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`;
  frame.title = 'Project film';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  return frame;
}
let activeTile;
function stopTile(tile) {
  tile.querySelector('video')?.pause();
  tile.classList.remove('playing');
  if (activeTile === tile) activeTile = null;
}
document.querySelectorAll('.tile').forEach(tile => {
  let timer;
  function start() {
    if (reduceMotion || saveData || !tile.dataset.preview) return;
    if (activeTile && activeTile !== tile) stopTile(activeTile);
    activeTile = tile;
    if (tile.dataset.preview) {
      let video = tile.querySelector('video');
      if (!video) {
        video = document.createElement('video');
        video.muted = true; video.loop = true; video.playsInline = true;
        video.preload = 'none'; video.src = tile.dataset.preview;
        video.setAttribute('aria-hidden', 'true'); tile.insertBefore(video, tile.firstChild.nextSibling);
      }
      video.play().then(() => { if (activeTile === tile) tile.classList.add('playing'); else video.pause(); }).catch(() => stopTile(tile));
    }
  }
  tile.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') timer = setTimeout(start, 180); });
  tile.addEventListener('pointerleave', () => { clearTimeout(timer); stopTile(tile); });
  tile.addEventListener('focus', start);
  tile.addEventListener('blur', () => stopTile(tile));
});
document.addEventListener('visibilitychange', () => { if (document.hidden && activeTile) stopTile(activeTile); });
document.querySelectorAll('.youtube-player').forEach(player => {
  const poster = player.querySelector('img');
  poster.addEventListener('error', () => poster.remove());
  if (poster.complete && !poster.naturalWidth) poster.remove();
  const button = player.querySelector('button');
  button.addEventListener('click', () => {
    const frame = youtubeFrame(player.dataset.id);
    frame.title = button.getAttribute('aria-label');
    player.replaceChildren(frame);
  });
});
// Start a film by clicking anywhere on the frame. Browsers only toggle playback
// on click after the video has loaded once, so handle the very first click here.
document.querySelectorAll('video.film').forEach(video => {
  function firstClick(event) {
    if (!video.paused) return;
    event.preventDefault();
    video.play().catch(() => {});
  }
  video.addEventListener('click', firstClick);
  video.addEventListener('play', () => video.removeEventListener('click', firstClick), { once: true });
});
