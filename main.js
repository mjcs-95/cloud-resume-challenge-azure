const root = document.documentElement;
const mq = matchMedia("(prefers-color-scheme: dark)");

/* Theme: follows the system until the visitor picks one */
const themeBtn = document.querySelector("#theme");
const currentTheme = () => root.dataset.theme || (mq.matches ? "dark" : "light");

function syncThemeButton() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    themeBtn.textContent = next === "dark" ? "Dark" : "Light";
    themeBtn.setAttribute("aria-label", `Switch to ${next} theme`);
}

themeBtn.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
        localStorage.setItem("theme", next);
    } catch {}
    syncThemeButton();
});
mq.addEventListener("change", syncThemeButton);
syncThemeButton();

/* Mobile menu */
const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");

function closeMenu() {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
}

menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
});

/* Enterprise / Games highlight *
const switchButtons = document.querySelectorAll(".switch button");
switchButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
        document.body.dataset.focus = btn.dataset.focus;
        switchButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    })
);
/**/

/* Highlight the nav link of the section in view */
const links = [...nav.querySelectorAll('a[href^="#"]')];
const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) => {
                const active = a.getAttribute("href") === `#${entry.target.id}`;
                if (active) a.setAttribute("aria-current", "true");
                else a.removeAttribute("aria-current");
            });
        });
    },
    { rootMargin: "-40% 0px -55% 0px" }
);
links.forEach((a) => {
    const section = document.querySelector(a.getAttribute("href"));
    if (section) observer.observe(section);
});

document.querySelector("#year").textContent = new Date().getFullYear();

const filterButtons = document.querySelectorAll(".filter button");
const projectCards = document.querySelectorAll("#work .card");

filterButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        projectCards.forEach((card) => {
            card.hidden = filter !== "all" && card.dataset.category !== filter;
        });
    })
);
