
// ========================================
// VANGUARD ESPORTS — MAIN JAVASCRIPT
// NEW ERA / 2026
// ========================================

// LOADING SCREEN

window.addEventListener("load", () => {
    const loader = document.getElementById("loader");

    if (loader) {
        setTimeout(() => {
            loader.classList.add("hidden");
        }, 700);
    }
});


// MOBILE NAVIGATION

const menuButton = document.getElementById("menuButton");
const navigation = document.querySelector(".navigation");

if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
        navigation.classList.toggle("active");

        const isOpen = navigation.classList.contains("active");

        menuButton.textContent = isOpen ? "✕" : "☰";
        menuButton.setAttribute("aria-expanded", isOpen);
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("active");
            menuButton.textContent = "☰";
            menuButton.setAttribute("aria-expanded", "false");
        });
    });
}


// HEADER SCROLL EFFECT

const header = document.querySelector(".header");

window.addEventListener("scroll", () => {
    if (!header) return;

    if (window.scrollY > 50) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }
}, { passive: true });


// REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
    ".intro, .teams-preview, .team-card, .section-heading"
);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {
        element.classList.add("reveal");
        observer.observe(element);
    });
}


// CURRENT YEAR

document.querySelectorAll("[data-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
});


// CONSOLE BRANDING

console.log(
    "%c VANGUARD ESPORTS ",
    "background:#fff;color:#080808;font-size:20px;font-weight:900;padding:12px;"
);

console.log(
    "%c MORE THAN A TEAM.",
    "color:#888;font-size:12px;letter-spacing:4px;"
);
