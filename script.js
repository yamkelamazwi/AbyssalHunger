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
let currentTime = 0;

// Ocean current
const current = {
    x: 0.15,
    y: -0.05
};

// Fish
const fish = {
    x: 0,
    y: 0,
    speed: 4,
    angle: 0
};

// Camera
const camera = {
    x: 0,
    y: 0
};

// Input
let targetX = canvas.width / 2;
let targetY = canvas.height / 2;

canvas.addEventListener("pointermove", (event) => {

    targetX =
        camera.x +
        (event.clientX - canvas.width / 2);

    targetY =
        camera.y +
        (event.clientY - canvas.height / 2);
});


// Foreground particles
const particles = [];

for (let i = 0; i < 200; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.2
    });
}

// Background particles
const deepParticles = [];

for (let i = 0; i < 150; i++) {
    deepParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4 + 2
    });
}

function updateFish() {

    const dx = targetX - fish.x;
    const dy = targetY - fish.y;

    fish.angle = Math.atan2(dy, dx);

    fish.x += dx * 0.05;
    fish.y += dy * 0.05;

    camera.x = fish.x;
    camera.y = fish.y;
}

function drawFish() {

    ctx.save();

    ctx.translate(
        fish.x - camera.x + canvas.width / 2,
        fish.y - camera.y + canvas.height / 2
    );

    const swimWobble =
        Math.sin(performance.now() * 0.008) * 0.08;

    ctx.rotate(
        fish.angle + swimWobble
    );

    const bodyWave =
        Math.sin(performance.now() * 0.015) * 2;

    // Body
    ctx.fillStyle = "#7aff8f";

    ctx.beginPath();

    ctx.ellipse(
        bodyWave,
        0,
        25,
        12,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Tail
    const tailSwing =
        Math.sin(performance.now() * 0.01) * 8;

    ctx.beginPath();

    ctx.moveTo(-20, 0);

    ctx.lineTo(
        -40,
        -10 + tailSwing
    );

    ctx.lineTo(
        -40,
        10 + tailSwing
    );

    ctx.closePath();

    ctx.fill();

    // Dorsal fin
    ctx.fillStyle = "#5fe06f";

    ctx.beginPath();

    ctx.moveTo(-5, -10);
    ctx.lineTo(-12, -25);
    ctx.lineTo(5, -12);

    ctx.closePath();

    ctx.fill();

    // Eye
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(
        10,
        -3,
        3,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "#000000";

    ctx.beginPath();

    ctx.arc(
        11,
        -3,
        1.5,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
}

function drawSurface() {

    const surfaceY = 80;

    ctx.fillStyle = "rgba(255,255,255,0.12)";

    ctx.beginPath();

    ctx.moveTo(0, surfaceY);

    for (let x = 0; x <= canvas.width; x += 20) {

        const wave =
            Math.sin(
                (x * 0.02) + (time * 2)
            ) * 6;

        ctx.lineTo(
            x,
            surfaceY + wave
        );
    }

    ctx.lineTo(
        canvas.width,
        0
    );

    ctx.lineTo(
        0,
        0
    );

    ctx.closePath();

    ctx.fill();
}

function gameLoop() {

    // Ocean gradient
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

    drawSurface();

    // Sun rays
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

    // Deep particles
    for (const particle of deepParticles) {

        particle.x += current.x * 0.2;
        particle.y += current.y * 0.2;

        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;

        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        ctx.fillStyle =
            "rgba(255,255,255,0.05)";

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

    // Foreground particles
    for (const particle of particles) {

        particle.x += current.x;
        particle.y += current.y - particle.speed;

        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;

        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        ctx.fillStyle =
            "rgba(255,255,255,0.15)";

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

    // Current movement
    currentTime += 0.005;

    current.x =
        Math.sin(currentTime) * 0.2;

    current.y =
        Math.cos(currentTime * 0.7) * 0.08;

    
    updateFish();
    drawFish();

    requestAnimationFrame(gameLoop);
}

gameLoop();
