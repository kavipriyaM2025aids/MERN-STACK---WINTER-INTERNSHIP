// Theme toggle button with persistence
const themeBtn = document.getElementById("themeBtn");

// Check saved theme from previous session
const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    if (themeBtn) themeBtn.textContent = "☀️";
}

if (themeBtn) {
    themeBtn.addEventListener("click", function () {
        const isDark = document.body.classList.toggle("dark-mode");
        themeBtn.textContent = isDark ? "☀️" : "🌙";
        localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
    });
}

// Automatically update footer year
const year = document.getElementById("year");
if (year) {
    year.textContent = new Date().getFullYear();
}
