const reveal = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  reveal.forEach(el => observer.observe(el));
} else reveal.forEach(el => el.classList.add('visible'));

const buttons = [...document.querySelectorAll('[data-category]')];
const groups = [...document.querySelectorAll('[data-group]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 'games';
let transitionTimer;
let pending = null;

const stage = document.querySelector('.project-stage');
const prev = stage.querySelector('.carousel-prev');
const next = stage.querySelector('.carousel-next');
const indicators = stage.querySelector('.carousel-indicators');
const position = stage.querySelector('.carousel-position');
const play = stage.querySelector('.carousel-play');
const slides = groups.flatMap(group => [...group.children].map((item, index) => ({ group, index, item })));
let playing = !reducedMotion.matches;
let autoTimer;
let hovering = false;
let interacting = false;
const indexes = new Map(groups.map(group => [group, 0]));
let targetIndex = null;
let scrollTimer;

function activeGroup() {
  return groups.find(group => group.dataset.group === current);
}
function clamp(index, group) {
  return Math.max(0, Math.min(index, group.children.length - 1));
}
function visibleIndex(group) {
  return clamp(Math.round(group.scrollLeft / (group.clientWidth || 1)), group);
}
function updateControls(index) {
  const group = activeGroup();
  const globalIndex = slides.findIndex(slide => slide.group === group && slide.index === index);
  prev.disabled = next.disabled = slides.length <= 1 || pending !== null;
  [...indicators.children].forEach((dot, i) => {
    if (i === globalIndex) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
    dot.disabled = pending !== null;
  });
  const label = `${globalIndex + 1} / ${slides.length}`;
  if (position.textContent !== label) position.textContent = label;
}
function goTo(index, animate = true) {
  const group = activeGroup();
  index = clamp(index, group);
  targetIndex = index;
  indexes.set(group, index);
  group.scrollTo({ left: index * group.clientWidth,
    behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant' });
  updateControls(index);
}
function buildIndicators() {
  indicators.replaceChildren();
  slides.forEach(({group, index, item}) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `Show ${item.querySelector('h3').textContent}`);
    dot.addEventListener('click', () => { showSlide(group, index); restartAuto(); });
    indicators.append(dot);
  });
  goTo(indexes.get(activeGroup()), false);
}
function showSlide(group, index) {
  if (pending) return;
  if (group === activeGroup()) goTo(index);
  else selectCategory(group.dataset.group, index);
}
function navigate(direction) {
  if (pending || !slides.length) return;
  const group = activeGroup();
  const index = targetIndex ?? visibleIndex(group);
  const globalIndex = slides.findIndex(slide => slide.group === group && slide.index === index);
  const destination = slides[(globalIndex + direction + slides.length) % slides.length];
  showSlide(destination.group, destination.index);
}
function restartAuto() {
  clearTimeout(autoTimer);
  if (!playing || hovering || interacting || stage.contains(document.activeElement) || document.hidden) return;
  autoTimer = setTimeout(() => { navigate(1); restartAuto(); }, 5000);
}
function updatePlay() {
  play.textContent = playing ? 'Pause' : 'Play';
  play.setAttribute('aria-label', playing ? 'Pause automatic project rotation' : 'Start automatic project rotation');
  restartAuto();
}
play.addEventListener('click', () => { playing = !playing; updatePlay(); });
prev.addEventListener('click', () => { navigate(-1); restartAuto(); });
next.addEventListener('click', () => { navigate(1); restartAuto(); });
stage.addEventListener('mouseenter', () => { hovering = true; restartAuto(); });
stage.addEventListener('mouseleave', () => { hovering = false; restartAuto(); });
stage.addEventListener('focusin', restartAuto);
stage.addEventListener('focusout', () => setTimeout(restartAuto, 0));
stage.addEventListener('pointerdown', () => { interacting = true; restartAuto(); });
for (const event of ['pointerup', 'pointercancel']) window.addEventListener(event, () => { interacting = false; restartAuto(); });
document.addEventListener('visibilitychange', restartAuto);
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) playing = false; updatePlay(); });
groups.forEach(group => {
  group.addEventListener('scroll', () => {
    if (group !== activeGroup() || pending) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      if (group !== activeGroup() || pending) return;
      const index = visibleIndex(group);
      targetIndex = null;
      indexes.set(group, index);
      updateControls(index);
    }, 120);
  }, { passive: true });
  // Allow touch/trackpad scrolling to take over from button navigation.
  for (const event of ['pointerdown', 'wheel']) {
    group.addEventListener(event, () => { targetIndex = null; restartAuto(); }, { passive: true });
  }
});
function selectCategory(category, destinationIndex = null) {
  const incoming = groups.find(group => group.dataset.group === category);
  if (!incoming) return;
  clearTimeout(transitionTimer);
  clearTimeout(scrollTimer);
  const outgoing = activeGroup();
  groups.forEach(group => {
    group.hidden = group !== outgoing;
    group.classList.remove('leaving', 'entering');
  });
  pending = null;
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
  if (category === current) {
    if (destinationIndex !== null) goTo(destinationIndex);
    else updateControls(targetIndex ?? visibleIndex(outgoing));
    return;
  }
  indexes.set(outgoing, targetIndex ?? visibleIndex(outgoing));
  pending = category;
  updateControls(indexes.get(outgoing));
  outgoing.classList.add('leaving');
  transitionTimer = setTimeout(() => {
    outgoing.hidden = true;
    outgoing.classList.remove('leaving');
    incoming.hidden = false;
    current = category;
    pending = null;
    goTo(destinationIndex ?? indexes.get(incoming), false);
    incoming.classList.add('entering');
  }, reducedMotion.matches ? 0 : 280);
}
buttons.forEach(button => button.addEventListener('click', () => { selectCategory(button.dataset.category); restartAuto(); }));
buildIndicators();
updatePlay();
let previousWidth = activeGroup().clientWidth;
function onResize() {
  const width = activeGroup().clientWidth;
  if (!width || width === previousWidth) return;
  previousWidth = width;
  if (!pending) goTo(indexes.get(activeGroup()), false);
}
if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(stage);
else window.addEventListener('resize', onResize);

const theme = document.querySelector('#theme');
function applyTheme(light) {
  document.body.classList.toggle('light', light);
  theme.textContent = light ? 'Dark' : 'Light';
  theme.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
}
try { applyTheme(localStorage.getItem('theme') === 'light'); } catch { }
theme.addEventListener('click', () => {
  const light = !document.body.classList.contains('light');
  applyTheme(light);
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { }
});
