// ---------------------------------------------------------
// 1. Sound on/off button for the YouTube video
// ---------------------------------------------------------
const ytFrame = document.querySelector('.hero-video iframe');
const soundBtn = document.querySelector('.sound-toggle');
let muted = true;

soundBtn.addEventListener('click', () => {
  muted = !muted;
  ytFrame.contentWindow.postMessage(
    JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] }),
    '*'
  );
  soundBtn.textContent = muted ? 'Sound on' : 'Sound off';
  soundBtn.setAttribute('aria-pressed', String(!muted));
});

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

steps.forEach((step) => storyObserver.observe(step));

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
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--progress', max > 0 ? scrollY / max : 0);
  };
  addEventListener('scroll', updateBar, { passive: true });
  updateBar();
}
