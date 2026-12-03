const button = document.getElementById("colorBtn");

const colors = [
    "#647C90",  // Dusty Blue
    "#8C6A7D",  // Muted Rose
    "#718B75",  // Sage Green
    "#A67C68",  // Soft Terracotta
    "#7D79A6",  // Muted Lavender
    "#9A8065",  // Caramel
    "#648B8B",  // Muted Teal
    "#A36A6A",  // Soft Berry
    "#7885A5",  // Steel Blue
    "#8A8B68"   // Olive
];

let index = 0;

button.addEventListener("click", function () {
    document.body.style.backgroundColor = colors[index];

    index++;

    if (index >= colors.length) {
        index = 0;
    }
});