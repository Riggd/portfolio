// This script handles the theme toggle button click.
// The initial theme is set by an inline script in the <head> to prevent FOUC.
import { track } from './tracker.js';

const toggle = document.getElementById("theme-toggle");

if (toggle) {
    const syncLabel = (theme) => {
        const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
        toggle.setAttribute("aria-label", label);
        toggle.setAttribute("title", label);
    };

    syncLabel(document.documentElement.getAttribute("data-theme"));

    toggle.onclick = function() {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const targetTheme = currentTheme === "light" ? "dark" : "light";
        document.documentElement.setAttribute('data-theme', targetTheme);
        sessionStorage.setItem('theme', targetTheme);
        syncLabel(targetTheme);
        track('theme_toggle');
    };
}