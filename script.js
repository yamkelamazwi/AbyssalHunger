// Canvas setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

let depth = 15;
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

    camera.x += (fish.x - camera.x) * 0.05;
    camera.y += (fish.y - camera.y) * 0.05;

    depth = Math.max(
    0,
    Math.floor(fish.y / 20) + 15
);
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

function drawDepth() {

    ctx.fillStyle = "white";

    ctx.font = "20px Arial";

    ctx.fillText(
        `Depth: ${depth}m`,
        20,
        40
    );
}

function drawSeabed() {

    ctx.fillStyle = "#142028";

    ctx.beginPath();

    const baseY =
        800 - camera.y + canvas.height * 0.55;

    ctx.moveTo(0, canvas.height);

    for (let x = 0; x <= canvas.width; x += 40) {

        const ridge =
            Math.sin(
                (x * 0.01) +
                (camera.x * 0.002)
            ) * 40

            +

            Math.sin(
                (x * 0.03) +
                (camera.x * 0.001)
            ) * 20;

        ctx.lineTo(
            x,
            baseY + ridge
        );
    }

    ctx.lineTo(
        canvas.width,
        canvas.height
    );

    ctx.closePath();

    ctx.fill();
}

const corals = [];

for (let i = 0; i < 100; i++) {

    corals.push({
        x: (Math.random() - 0.5) * 10000,
        size: 20 + Math.random() * 40
    });
}

function drawCorals() {

    const baseY =
        800 - camera.y + canvas.height * 0.55;

    ctx.fillStyle = "#203840";

    for (const coral of corals) {

        const screenX =
            coral.x - camera.x + canvas.width / 2;

        const ridge =
            Math.sin(
                (coral.x * 0.01) +
                (camera.x * 0.002)
            ) * 40

            +

            Math.sin(
                (coral.x * 0.03) +
                (camera.x * 0.001)
            ) * 20;

        const screenY =
            baseY + ridge;

        ctx.beginPath();

        ctx.moveTo(screenX, screenY);

        ctx.lineTo(
            screenX - coral.size * 0.4,
            screenY - coral.size
        );

        ctx.lineTo(
            screenX,
            screenY - coral.size * 0.7
        );

        ctx.lineTo(
            screenX + coral.size * 0.4,
            screenY - coral.size
        );

        ctx.closePath();

        ctx.fill();
    }
}

function drawCorals() {

    const baseY =
        800 - camera.y + canvas.height * 0.55;

    ctx.fillStyle = "#203840";

    for (const coral of corals) {

        const screenX =
            coral.x - camera.x + canvas.width / 2;

        const ridge =
            Math.sin(
                (coral.x * 0.01) +
                (camera.x * 0.002)
            ) * 40

            +

            Math.sin(
                (coral.x * 0.03) +
                (camera.x * 0.001)
            ) * 20;

        const screenY =
            baseY + ridge;

        ctx.beginPath();

        ctx.moveTo(screenX, screenY);

        ctx.lineTo(
            screenX - coral.size * 0.4,
            screenY - coral.size
        );

        ctx.lineTo(
            screenX,
            screenY - coral.size * 0.7
        );

        ctx.lineTo(
            screenX + coral.size * 0.4,
            screenY - coral.size
        );

        ctx.closePath();

        ctx.fill();
    }
}

const whaleBones = [];

for (let i = 0; i < 15; i++) {

    whaleBones.push({
        x: (Math.random() - 0.5) * 10000,
        size: 60 + Math.random() * 80
    });

}

function drawWhaleBones() {

    const baseY =
        800 - camera.y + canvas.height * 0.55;

    ctx.strokeStyle = "#aab3b8";
    ctx.lineWidth = 4;

    for (const bone of whaleBones) {

        const screenX =
            bone.x - camera.x + canvas.width / 2;

        const ridge =
            Math.sin(
                (bone.x * 0.01) +
                (camera.x * 0.002)
            ) * 40

            +

            Math.sin(
                (bone.x * 0.03) +
                (camera.x * 0.001)
            ) * 20;

        const screenY =
            baseY + ridge;

        for (let i = 0; i < 6; i++) {

            ctx.beginPath();

            ctx.arc(
                screenX + i * 12,
                screenY,
                bone.size * 0.15,
                Math.PI,
                0
            );

            ctx.stroke();
        }
    }
}

const ambientFish = [];

for (let i = 0; i < 50; i++) {

    ambientFish.push({
        x: (Math.random() - 0.5) * 3000,
        y: 200 + Math.random() * 800,
        speed: 0.5 + Math.random(),
        size: 3 + Math.random() * 3
    });

}

function drawAmbientFish() {

    ctx.fillStyle = "rgba(180,220,255,0.5)";

    for (const fishy of ambientFish) {

        fishy.x += fishy.speed;

        const screenX =
            fishy.x - camera.x + canvas.width / 2;

        const screenY =
            fishy.y - camera.y + canvas.height * 0.55;

        if (
            screenX < -50 ||
            screenX > canvas.width + 50
        ) {
            continue;
        }

        ctx.beginPath();

        ctx.ellipse(
            screenX,
            screenY,
            fishy.size,
            fishy.size * 0.5,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}

const shadows = [];

for (let i = 0; i < 12; i++) {

    shadows.push({
        x: (Math.random() - 0.5) * 6000,
        y: 400 + Math.random() * 1200,
        width: 150 + Math.random() * 250,
        height: 40 + Math.random() * 80,
        speed: 0.1 + Math.random() * 0.2
    });

}

function drawShadows() {

    for (const shadow of shadows) {

        shadow.x += shadow.speed;

        const screenX =
            shadow.x - camera.x + canvas.width / 2;

        const screenY =
            shadow.y - camera.y + canvas.height * 0.55;

        if (
            screenX < -300 ||
            screenX > canvas.width + 300
        ) {
            continue;
        }

        ctx.fillStyle =
            "rgba(0,0,0,0.12)";

        ctx.beginPath();

        ctx.ellipse(
            screenX,
            screenY,
            shadow.width,
            shadow.height,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}

function drawFog() {

    const fogStrength =
        Math.min(
            depth / 400,
            0.6
        );

    const fogGradient =
        ctx.createRadialGradient(
            canvas.width / 2,
            canvas.height * 0.55,
            50,
            canvas.width / 2,
            canvas.height * 0.55,
            canvas.width * 0.75
        );

    fogGradient.addColorStop(
        0,
        `rgba(0,0,0,0)`
    );

    fogGradient.addColorStop(
        1,
        `rgba(0,0,0,${fogStrength})`
    );

    ctx.fillStyle = fogGradient;

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );
}

const deepEyes = [];

for (let i = 0; i < 25; i++) {

    deepEyes.push({
        x: (Math.random() - 0.5) * 8000,
        y: 500 + Math.random() * 2000,
        size: 2 + Math.random() * 3
    });

}

function drawDeepEyes() {

    if (depth < 150) return;

    const visibility =
        Math.min(
            (depth - 150) / 300,
            1
        );

    for (const eye of deepEyes) {

        const screenX =
            eye.x - camera.x + canvas.width / 2;

        const screenY =
            eye.y - camera.y + canvas.height * 0.55;

        if (
            screenX < -50 ||
            screenX > canvas.width + 50 ||
            screenY < -50 ||
            screenY > canvas.height + 50
        ) {
            continue;
        }

        ctx.fillStyle =
            `rgba(0,255,180,${0.25 * visibility})`;

        ctx.beginPath();

        ctx.arc(
            screenX - 4,
            screenY,
            eye.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.beginPath();

        ctx.arc(
            screenX + 4,
            screenY,
            eye.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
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

    const darkness = Math.min(
    depth / 1000,
    0.75
);

ctx.fillStyle =
    `rgba(0,0,20,${darkness})`;

ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
);

    // Sun rays
    for (let i = 0; i < 12; i++) {

        const x =
            i * 180 +
            Math.sin(time + i) * 40;

        const lightStrength =
    Math.max(
        0,
        0.03 - (depth * 0.00004)
    );

    ctx.fillStyle =
    `rgba(255,255,255,${lightStrength})`;

        ctx.fillRect(
            x,
            0,
            60,
            canvas.height
        );
    }

    drawSeabed();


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
    drawFog();
    drawDepth();
    drawCorals();
    drawAmbientFish();
    drawDeepEyes();
    drawSeabed();
    drawWhaleBones();

    requestAnimationFrame(gameLoop);
}

gameLoop();
