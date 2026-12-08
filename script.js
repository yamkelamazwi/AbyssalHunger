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

const particles = [];

for (let i = 0; i < 200; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.2
    });
}

const fish = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    speed: 4
};

let targetX = fish.x;
let targetY = fish.y;

canvas.addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
});

function updateFish() {

    const dx = targetX - fish.x;
    const dy = targetY - fish.y;

    fish.x += dx * 0.03;
    fish.y += dy * 0.03;
}

function drawFish() {

    ctx.fillStyle = "#7aff8f";

    ctx.beginPath();

    ctx.ellipse(
        fish.x,
        fish.y,
        25,
        12,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();
}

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

for (const particle of particles) {

    particle.y -= particle.speed;

    if (particle.y < 0) {
        particle.y = canvas.height;
        particle.x = Math.random() * canvas.width;
    }

    ctx.fillStyle = "rgba(255,255,255,0.15)";

    ctx.beginPath();

    ctx.arc(
        particle.x,
        particle.y,
        particle.size,
        0,
        Math.PI * 2
    );

    ctx.fill();
}
updateFish();
drawFish();

    requestAnimationFrame(gameLoop);
}

gameLoop();
