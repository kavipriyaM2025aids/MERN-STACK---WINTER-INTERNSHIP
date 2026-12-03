count = 100;
const button = document.getElementById("increase");
ton.addEventListener("click", function() {
    count++;
    document.getElementById("count1").textContent = count;
    document.getElementById("count2").textContent = count;
    document.getElementById("count3").textContent = count;
    document.getElementById("count4").textContent = count;
    document.getElementById("count5").textContent = count;
});