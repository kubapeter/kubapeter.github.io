"use strict";

document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-nav");

if (menuButton && menu) {
    const closeMenu = () => {
        menu.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
    };

    menuButton.addEventListener("click", () => {
        const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!isExpanded));
        menu.classList.toggle("is-open", !isExpanded);
    });

    menu.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest("a")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("is-open")) {
            closeMenu();
            menuButton.focus();
        }
    });
}

const themeButton = document.querySelector("[data-theme-toggle]");

if (themeButton) {
    const storageKey = "portfolio-theme";
    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem(storageKey);
    } catch {
        // The theme switch still works when browser storage is unavailable.
    }

    if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.dataset.theme = savedTheme;
    }

    const updateThemeButton = () => {
        const isDark = document.documentElement.dataset.theme === "dark";
        themeButton.textContent = isDark ? "Light mode" : "Dark mode";
        themeButton.setAttribute("aria-pressed", String(isDark));
    };

    updateThemeButton();

    themeButton.addEventListener("click", () => {
        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = nextTheme;
        updateThemeButton();

        try {
            localStorage.setItem(storageKey, nextTheme);
        } catch {
            // The selected theme remains active until this page is reloaded.
        }
    });
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
});
