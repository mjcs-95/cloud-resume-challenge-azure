// ============================================================
// Scroll reveal
// ============================================================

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
} else {
    reveal.forEach(el => el.classList.add('visible'));
}

// ============================================================
// Project carousel
// ============================================================

const tabs = [...document.querySelectorAll('[data-category]')];
const groups = [...document.querySelectorAll('[data-group]')];
const stage = document.querySelector('.project-stage');
const prev = stage.querySelector('.carousel-prev');
const next = stage.querySelector('.carousel-next');
const dotsBox = stage.querySelector('.carousel-indicators');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let group = groups.find(g => !g.hidden) || groups[0];
let active = 0;
let lastWidth = 0;

const count = () => group.children.length;
const currentIndex = () => Math.round(group.scrollLeft / (group.clientWidth || 1));

function goTo(index, smooth = true) {
    active = Math.max(0, Math.min(index, count() - 1));
    group.scrollTo({
        left: active * group.clientWidth,
        behavior: smooth && !reduced.matches ? 'smooth' : 'instant'
    });
    updateControls(active);
}

function updateControls(index) {
    prev.disabled = index === 0;
    next.disabled = index === count() - 1;
    [...dotsBox.children].forEach((dot, n) => {
        if (n === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
    });
}

function buildDots() {
    dotsBox.replaceChildren(...[...group.children].map((slide, n) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Show ${slide.querySelector('h3').textContent}`);
        dot.addEventListener('click', () => goTo(n));
        return dot;
    }));
}

function selectCategory(category) {
    group = groups.find(g => g.dataset.group === category);
    groups.forEach(g => (g.hidden = g !== group));
    tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.category === category)));
    buildDots();
    lastWidth = group.clientWidth;
    goTo(0, false);
}

tabs.forEach(tab => {
    const tabGroup = groups.find(g => g.dataset.group === tab.dataset.category);
    tab.querySelector('span').textContent = String(tabGroup.children.length).padStart(2, '0');
    tab.addEventListener('click', () => selectCategory(tab.dataset.category));
});

groups.forEach(g => g.addEventListener('scroll', () => {
    // Ignore scroll events caused by a width change; the resize observer re-aligns instead
    if (g !== group || g.clientWidth !== lastWidth) return;
    active = currentIndex();
    updateControls(active);
}, { passive: true }));

prev.addEventListener('click', () => goTo(active - 1));
next.addEventListener('click', () => goTo(active + 1));

if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
        const width = group.clientWidth;
        if (!width || width === lastWidth) return;
        lastWidth = width;
        goTo(active, false);
    }).observe(stage);
}

selectCategory(group.dataset.group);

// ============================================================
// Email (assembled at runtime; never written as one string in the source)
// ============================================================

// Fill in your address here. Keep it split in three parts.
const EMAIL_USER = 'your.name';
const EMAIL_DOMAIN = 'example';
const EMAIL_TLD = 'com';

const emailAddress = () => `${EMAIL_USER}@${EMAIL_DOMAIN}.${EMAIL_TLD}`;

// The text is stored reversed in the DOM; CSS (direction: rtl + bidi-override) draws it forwards.
document.querySelectorAll('[data-email-text]').forEach(el => {
    el.textContent = [...emailAddress()].reverse().join('');
});

// The mailto: link only exists once a person interacts with the link.
document.querySelectorAll('[data-email]').forEach(link => {
    for (const type of ['pointerenter', 'focus', 'touchstart', 'click']) {
        link.addEventListener(type, () => {
            link.href = `mailto:${emailAddress()}`;
        }, { once: true, passive: true });
    }
});

// Selecting the reversed text would copy it backwards, so there is a copy button.
document.querySelector('[data-email-copy]')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    try {
        await navigator.clipboard.writeText(emailAddress());
        button.textContent = 'Copied';
    } catch {
        window.prompt('Copy my email:', emailAddress());
    }
    setTimeout(() => (button.textContent = 'Copy'), 1800);
});

// ============================================================
// Theme management
// ============================================================

const theme = document.querySelector('#theme');

function applyTheme(light) {
    document.body.classList.toggle('light', light);

    theme.textContent = light ? 'Dark' : 'Light';

    theme.setAttribute(
        'aria-label',
        light
            ? 'Switch to dark theme'
            : 'Switch to light theme'
    );
}

try {
    applyTheme(localStorage.getItem('theme') === 'light');
} catch { }

theme.addEventListener('click', () => {
    const light = !document.body.classList.contains('light');

    applyTheme(light);

    try {
        localStorage.setItem(
            'theme',
            light ? 'light' : 'dark'
        );
    } catch { }
});