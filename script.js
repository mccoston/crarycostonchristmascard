// ---------------------------------------------------------
// 1. Video sound
//    Browsers only allow sound after a tap or click, so the
//    "Tap to open your card" screen turns the sound on.
// ---------------------------------------------------------
const ytFrame = document.querySelector('.hero-video iframe');
const soundBtn = document.querySelector('.sound-toggle');
const gate = document.querySelector('.intro-gate');
let muted = true;

function sendToVideo(func) {
  if (!ytFrame) return;
  ytFrame.contentWindow.postMessage(
    JSON.stringify({ event: 'command', func: func, args: [] }),
    '*'
  );
}

function setSound(on) {
  muted = !on;
  sendToVideo(on ? 'unMute' : 'mute');
  if (on) sendToVideo('playVideo');
  if (soundBtn) {
    soundBtn.textContent = on ? 'Sound off' : 'Sound on';
    soundBtn.setAttribute('aria-pressed', String(on));
  }
}

// The opening screen is optional: this only runs if the page has one
if (gate) {
  gate.addEventListener('click', () => {
    setSound(true);
    gate.classList.add('is-hidden');
    document.body.classList.remove('is-locked');
  });
} else if (soundBtn) {
  soundBtn.textContent = 'Sound on';
}

if (soundBtn) soundBtn.addEventListener('click', () => setSound(muted));

// ---------------------------------------------------------
// 2. Scroll story: switch the photo + background
//    when a text card reaches the middle of the screen
// ---------------------------------------------------------
const story = document.querySelector('.story');
const steps = document.querySelectorAll('.step');
const photos = document.querySelectorAll('.story-photo');

const storyObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const n = entry.target.dataset.step;

    story.dataset.active = n;
    steps.forEach((s) => s.classList.toggle('is-active', s.dataset.step === n));
    photos.forEach((p) => p.classList.toggle('is-active', p.dataset.step === n));
  });
}, { rootMargin: '-45% 0px -45% 0px' });

if (story) steps.forEach((step) => storyObserver.observe(step));

// ---------------------------------------------------------
// 3. Fallback for browsers without CSS scroll-driven animations
// ---------------------------------------------------------
const supportsScrollTimeline = CSS.supports('animation-timeline: view()');

if (!supportsScrollTimeline) {
  document.documentElement.classList.add('no-scroll-timeline');

  // Fade things in as they appear
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Progress bar
  const bar = document.querySelector('.progress');
  const updateBar = () => {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--progress', max > 0 ? scrollY / max : 0);
  };
  addEventListener('scroll', updateBar, { passive: true });
  updateBar();
}

// ---------------------------------------------------------
// 4. Gallery lightbox: click a photo to see it full-screen
//    Arrows / swipe to move between photos, Esc or click outside to close
// ---------------------------------------------------------
const galleryFigures = [...document.querySelectorAll('.gallery figure')];
const galleryImages = galleryFigures.map((f) => f.querySelector('img'));

const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.setAttribute('role', 'dialog');
lightbox.setAttribute('aria-modal', 'true');
lightbox.setAttribute('aria-label', 'Photo viewer');
lightbox.innerHTML = `
  <img class="lightbox-img" alt="">
  <button class="lightbox-close" type="button" aria-label="Close">×</button>
  <button class="lightbox-prev" type="button" aria-label="Previous photo">‹</button>
  <button class="lightbox-next" type="button" aria-label="Next photo">›</button>
  <div class="lightbox-caption"></div>
`;
document.body.appendChild(lightbox);

const lbImg = lightbox.querySelector('.lightbox-img');
const lbCaption = lightbox.querySelector('.lightbox-caption');
let lbIndex = 0;
let lastFocused = null;

function showPhoto(i) {
  lbIndex = (i + galleryImages.length) % galleryImages.length;
  const src = galleryImages[lbIndex];
  lbImg.classList.add('is-changing');
  setTimeout(() => {
    lbImg.src = src.currentSrc || src.src;
    lbImg.alt = src.alt;
    lbCaption.textContent = `${lbIndex + 1} / ${galleryImages.length}`;
    lbImg.classList.remove('is-changing');
  }, lightbox.classList.contains('is-open') ? 150 : 0);
}

function openLightbox(i) {
  lastFocused = document.activeElement;
  showPhoto(i);
  lightbox.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  lightbox.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
  lightbox.classList.remove('is-open');
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}

galleryFigures.forEach((fig, i) => {
  fig.tabIndex = 0;
  fig.setAttribute('role', 'button');
  fig.setAttribute('aria-label', 'Expand photo ' + (i + 1));
  fig.addEventListener('click', () => openLightbox(i));
  fig.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
});

lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showPhoto(lbIndex - 1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => showPhoto(lbIndex + 1));

// Click the dark background to close
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

// Keyboard: Esc closes, arrow keys move
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1);
  if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
});

// Phones: swipe left/right to move between photos
let touchStartX = null;
lightbox.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', (e) => {
  if (touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
  touchStartX = null;
});
