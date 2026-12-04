const reveal = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.08 });
  reveal.forEach(el => observer.observe(el));
} else reveal.forEach(el => el.classList.add('visible'));
const buttons = [...document.querySelectorAll('[data-category]')];
const groups = [...document.querySelectorAll('[data-group]')];
let current = 'games'; let transitionTimer; let autoTimer; let pending;
function selectCategory(next) {
  if (pending) {
    clearTimeout(transitionTimer);
    groups.forEach(group => { group.hidden = group.dataset.group !== current; group.classList.remove('leaving', 'entering'); });
    pending = null;
  }
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === next)));
  if (next === current) return;
  const outgoing = groups.find(group => group.dataset.group === current);
  const incoming = groups.find(group => group.dataset.group === next);
  pending = next;
  outgoing.classList.add('leaving');
  const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280;
  transitionTimer = setTimeout(() => { outgoing.hidden = true; outgoing.classList.remove('leaving'); incoming.hidden = false; incoming.classList.remove('entering'); void incoming.offsetWidth; incoming.classList.add('entering'); current = next; pending = null; }, delay);
}
buttons.forEach(button => button.addEventListener('click', () => { clearTimeout(autoTimer); selectCategory(button.dataset.category); }));
autoTimer = setTimeout(() => selectCategory('software'), 1000);
const theme = document.querySelector('#theme');
function applyTheme(light) { document.body.classList.toggle('light', light); theme.textContent = light ? 'Dark' : 'Light'; theme.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme'); }
try { applyTheme(localStorage.getItem('theme') === 'light'); } catch { }
theme.addEventListener('click', () => { const light = !document.body.classList.contains('light'); applyTheme(light); try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { } });
