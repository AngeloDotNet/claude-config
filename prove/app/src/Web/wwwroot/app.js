window.highlightRow = (id, amount) => {
    const row = document.getElementById(id);
    if (row) {
        row.classList.toggle("large", amount > 100);
    }
};

window.watchWidth = (component) => {
    window.addEventListener("resize", () => component.invokeMethodAsync("SetWidth", window.innerWidth));
};
