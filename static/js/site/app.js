/**
 * @file app.js
 * @summary Handles light/dark theme toggling for the website.
 * @description
 * Provides functionality to toggle between dark and light themes using a button.
 * Stores the user's preferred theme in localStorage and applies it on page load.
 * Updates the toggle button text and aria-label for accessibility.
 */

document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.querySelector('.theme-toggle');
    const html = document.documentElement;
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
        html.setAttribute('data-theme', storedTheme);
        updateToggleText(storedTheme);
    } else {
        html.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        updateToggleText('dark');
    }

    /**
     * Updates the toggle button text and accessibility label.
     * @param {string} currentTheme - The theme currently applied ('dark' or 'light').
     */
    function updateToggleText(currentTheme) {
        if (themeToggle) {
            themeToggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
            themeToggle.setAttribute('aria-label', `Toggle to ${currentTheme === 'dark' ? 'light' : 'dark'} theme`);
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            let currentTheme = html.getAttribute('data-theme');
            let newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateToggleText(newTheme);
        });
    }
});
