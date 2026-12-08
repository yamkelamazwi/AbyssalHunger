
// Canvas setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

let time = 0;

// Draw loop
function gameLoop() {

    // Ocean background
    const gradient = ctx.createLinearGradient(
    0,
    0,
    0,
    canvas.height
);

gradient.addColorStop(0, "#4fa9d8");
gradient.addColorStop(0.4, "#0b3d5c");
gradient.addColorStop(1, "#02131f");

ctx.fillStyle = gradient;
time += 0.01;

ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
);

  for (let i = 0; i < 12; i++) {

    const x =
        i * 180 +
        Math.sin(time + i) * 40;

    ctx.fillStyle =
        "rgba(255,255,255,0.03)";

    ctx.fillRect(
        x,
        0,
        60,
        canvas.height
    );
}

    requestAnimationFrame(gameLoop);
}

gameLoop();
