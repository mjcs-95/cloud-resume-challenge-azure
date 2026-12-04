const root = document.documentElement;
const mq = matchMedia("(prefers-color-scheme: dark)");
const themeBtn = document.querySelector("#theme");

const nextTheme = () => (root.dataset.theme || (mq.matches ? "dark" : "light")) === "dark"
    ? "light" : "dark";

function syncThemeButton() {
    const next = nextTheme();
    themeBtn.textContent = next === "dark" ? "Dark" : "Light";
    themeBtn.setAttribute("aria-label", `Switch to ${next} theme`);
}

themeBtn.addEventListener("click", () => {
    root.dataset.theme = nextTheme();
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    syncThemeButton();
});
mq.addEventListener("change", syncThemeButton);
syncThemeButton();

const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");

function setMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        menu.focus({ preventScroll: true });
    }
});

/* Active section */
const links = nav.querySelectorAll('a[href^="#"]');
const observer = new IntersectionObserver(entries => {
    const active = entries.findLast(entry => entry.isIntersecting);
    if (!active) return;
    links.forEach(link => {
        if (link.hash === `#${active.target.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
    });
}, { rootMargin: "-40% 0px -55% 0px" });
links.forEach(link => {
    const section = document.getElementById(link.hash.slice(1));
    if (section) observer.observe(section);
});

/* Project filters */
const filters = document.querySelector(".filter");
const buttons = filters.querySelectorAll("button");
const cards = document.querySelectorAll("#work .card");
filters.addEventListener("click", event => {
    const filter = event.target.closest("button[data-filter]")?.dataset.filter;
    if (!filter) return;
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
    cards.forEach(card => card.hidden = filter !== "all" && card.dataset.category !== filter);
});

document.querySelector("#year").textContent = new Date().getFullYear();

/* Scroll reveal */
function initScrollReveal() {
    if (
        !("IntersectionObserver" in window) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        return;
    }

    const elements = document.querySelectorAll("[data-reveal]");

    const observer = new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;

            target.classList.add("visible");
            observer.unobserve(target);
        });
    }, {
        threshold: 0.1
    });

    elements.forEach(element => {
        const animation = element.dataset.reveal;

        element.classList.add("reveal");

        if (animation) {
            element.classList.add(`reveal-${animation}`);
        }

        observer.observe(element);
    });
}

initScrollReveal();