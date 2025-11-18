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
