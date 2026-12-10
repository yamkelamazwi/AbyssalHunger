// Canvas setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const joystickBase =
 document.getElementById("joystickBase");

const joystickStick =
 document.getElementById("joystickStick");

function resizeCanvas() {
 canvas.width = window.innerWidth;
 canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

let depth = 15;
let biomass = 0;
let stage = 1;
let gameOver = false;
let killedBy = "";
let time = 0;
let currentTime = 0;
let usingPointer = true;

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
 angle: 0,
 vx: 0,
 vy: 0
};

// Camera
const camera = {
    x: 0,
    y: 0
};



// Input
let targetX = canvas.width / 2;
let targetY = canvas.height / 2;
let joystickX = 0;
let joystickY = 0;
let joystickActive = false;

canvas.addEventListener("pointermove", (event) => {
    usingPointer = true;

    targetX =
        camera.x +
        (event.clientX - canvas.width / 2);

    targetY =
        camera.y +
        (event.clientY - canvas.height / 2);
});

joystickBase.addEventListener(
 "pointerdown",
 () => {
  joystickActive = true;
  usingPointer = false;
 }
);


  window.addEventListener(
 "pointerup",
 () => {

  joystickActive = false;

  joystickX = 0;
  joystickY = 0;

  targetX = fish.x;
  targetY = fish.y;

  joystickStick.style.left = "50%";
  joystickStick.style.top = "50%";
 }
);

window.addEventListener(
 "pointermove",
 (event) => {

  if (!joystickActive) return;

  const rect =
   joystickBase.getBoundingClientRect();

  const centerX =
   rect.left + rect.width / 2;

  const centerY =
   rect.top + rect.height / 2;

  let dx =
   event.clientX - centerX;

  let dy =
   event.clientY - centerY;

  const distance =
   Math.sqrt(dx * dx + dy * dy);

  const maxDistance = 30;

  if (distance > maxDistance) {

   dx =
    dx / distance *
    maxDistance;

   dy =
    dy / distance *
    maxDistance;
  }

  joystickX =
   dx / maxDistance;

  joystickY =
   dy / maxDistance;

  joystickStick.style.left =
   `calc(50% + ${dx}px)`;

  joystickStick.style.top =
   `calc(50% + ${dy}px)`;
 }
);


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

function updateEvolution() {

    if (biomass >= 200) {
        stage = 4;
    }
    else if (biomass >= 100) {
        stage = 3;
    }
    else if (biomass >= 40) {
        stage = 2;
    }
    else {
        stage = 1;
    }
}

function updateFish() {
    if (gameOver) return;

    // Joystick control (mobile)
    if (joystickActive) {

    fish.vx = joystickX * 6;
    fish.vy = joystickY * 6;

    fish.angle = Math.atan2(
        joystickY,
        joystickX
    );

} else if (usingPointer) {

    const dx =
        targetX - fish.x;

    const dy =
        targetY - fish.y;

    fish.vx = dx * 0.03;
    fish.vy = dy * 0.03;

    fish.angle = Math.atan2(
        dy,
        dx
    ); 
} 

    // Water drag
    fish.vx *= 0.97;
    fish.vy *= 0.97;

    // Move fish
    fish.x += fish.vx;
    fish.y += fish.vy;

    // Rotate fish in movement direction
    if (
        Math.abs(fish.vx) > 0.01 ||
        Math.abs(fish.vy) > 0.01
    ) {
        fish.angle = Math.atan2(
            fish.vy,
            fish.vx
        );
    }

    // Seabed collision
    const fishRadius = 20;

    const seabedY =
        getSeabedHeight(fish.x);

    if (fish.y + fishRadius > seabedY) {
        fish.y = seabedY - fishRadius;
        fish.vy = 0;
    }

    // Camera follow
    camera.x +=
        (fish.x - camera.x) * 0.05;

    camera.y +=
        (fish.y - camera.y) * 0.05;

    // Depth meter
    depth = Math.max(
        0,
        Math.floor(fish.y / 20) + 15
    );

    // Eat food fish
    for (
        let i = foodFish.length - 1;
        i >= 0;
        i--
    ) {
        const food = foodFish[i];

        const dx =
            food.x - fish.x;

        const dy =
            food.y - fish.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        if (distance < 30) {

            biomass += 1;

            foodFish.splice(i, 1);

            foodFish.push({
                x:
                    fish.x +
                    (Math.random() - 0.5) * 3000,

                y:
                    fish.y +
                    (Math.random() - 0.5) * 1500,

                size: 6
            });
        }
    }updateEvolution();
}


 const fishRadius = 20;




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

let bodyLength = 25;
let bodyHeight = 12;

if (stage === 2) {
 bodyLength = 30;
 bodyHeight = 14;
}

if (stage === 3) {
 bodyLength = 35;
 bodyHeight = 16;
}

if (stage === 4) {
 bodyLength = 40;
 bodyHeight = 18;
}    

    // Body
    ctx.fillStyle = "#7aff8f";

    ctx.beginPath();

ctx.ellipse(
 bodyWave,
 0,
 bodyLength,
 bodyHeight,
 0,
 0,
 Math.PI * 2
);

    ctx.fill();

    // Tail
    const tailSwing =
        Math.sin(performance.now() * 0.01) * 8;

    ctx.beginPath();

    ctx.moveTo(
 -bodyLength * 0.8,
 0
);

    ctx.lineTo(
 -bodyLength * 1.6,
 -10 + tailSwing
);

    ctx.lineTo(
 -bodyLength * 1.6,
 10 + tailSwing
);

    ctx.closePath();

    ctx.fill();

    // Dorsal fin
    ctx.fillStyle = "#5fe06f";

    ctx.beginPath();

    if (stage >= 2) {

 ctx.fillStyle = "#66ff99";

 ctx.beginPath();

 ctx.moveTo(
  -bodyLength * 0.2,
  bodyHeight * 0.8
 );

 ctx.lineTo(
  -bodyLength * 0.8,
  bodyHeight * 1.8
 );

 ctx.lineTo(
  bodyLength * 0.1,
  bodyHeight
 );

 ctx.closePath();

 ctx.fill();
}

if (stage >= 2) {

 ctx.fillStyle = "#5fe06f";

 ctx.beginPath();

 ctx.moveTo(-20, -5);
 ctx.lineTo(-30, -18);
 ctx.lineTo(-10, -8);

 ctx.closePath();
 ctx.fill();
}

    ctx.moveTo(
 -bodyLength * 0.2,
 -bodyHeight
);

ctx.lineTo(
 -bodyLength * 0.45,
 -bodyHeight * 2.2
);

ctx.lineTo(
 bodyLength * 0.2,
 -bodyHeight
);

    ctx.closePath();

    ctx.fill();

    if (stage >= 3) {

 ctx.fillStyle = "#5fe06f";

 ctx.beginPath();

 ctx.moveTo(
  bodyLength,
  0
 );

 ctx.lineTo(
  bodyLength + 15,
  5
 );

 ctx.lineTo(
  bodyLength,
  12
 );

 ctx.closePath();

 ctx.fill();
}

    // Eye
    ctx.fillStyle =
 stage >= 4
 ? "#00ffcc"
 : "#ffffff";

    ctx.beginPath();

    const eyeSize =
 stage >= 3 ? 5 : 3;

ctx.arc(
 bodyLength * 0.4,
 -3,
 eyeSize,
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

function drawBiomass() {

    ctx.fillStyle = "white";

    ctx.font = "20px Arial";

    ctx.fillText(
        `Biomass: ${biomass}`,
        20,
        70
    );
}

function drawStage() {

    ctx.fillStyle = "white";

    ctx.font = "20px Arial";

    ctx.fillText(
        `Stage: ${stage}`,
        20,
        100
    );
}


function drawFoodFish() {

    ctx.fillStyle = "#ffd966";

    for (const food of foodFish) {

        const screenX =
            food.x - camera.x + canvas.width / 2;

        const screenY =
            food.y - camera.y + canvas.height / 2;

        // body
        ctx.beginPath();
        ctx.ellipse(
            screenX,
            screenY,
            6,
            3,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // tail
        ctx.beginPath();
        ctx.moveTo(screenX - 5, screenY);
        ctx.lineTo(screenX - 10, screenY - 4);
        ctx.lineTo(screenX - 10, screenY + 4);
        ctx.closePath();
        ctx.fill();
    }
}

function drawPredators() {

 for (const predator of predators) {

  const screenX =
   predator.x -
   camera.x +
   canvas.width / 2;

  const screenY =
   predator.y -
   camera.y +
   canvas.height / 2;

   ctx.save();

ctx.translate(
 screenX,
 screenY
);

ctx.rotate(
 predator.angle || 0
);

  ctx.fillStyle = predator.color;

  ctx.beginPath();

  ctx.ellipse(
 0,
 0,
 predator.size,
 predator.size * 0.5,
 0,
 0,
 Math.PI * 2
); 


  ctx.fill();

  ctx.beginPath();

  ctx.moveTo(
 -predator.size * 0.8,
 0
);

ctx.lineTo(
 -predator.size * 1.5,
 -predator.size * 0.4
);

ctx.lineTo(
 -predator.size * 1.5,
 predator.size * 0.4
);

  ctx.closePath();

  ctx.fill();
  ctx.fillStyle = "#ffffff";

ctx.beginPath();

ctx.arc(
 predator.size * 0.4,
 -2,
 2,
 0,
 Math.PI * 2
);

ctx.fill();
  ctx.restore();
 
 }

}

function drawFishingBoats() {

 for (const boat of fishingBoats) {

  const screenX =
   boat.x -
   camera.x +
   canvas.width / 2;

  const screenY = 80;

  ctx.strokeStyle = "#aa8833";

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.moveTo(
   screenX,
   screenY
  );

  ctx.lineTo(
   screenX,
   screenY + boat.hookLength
  );

  ctx.stroke();

  ctx.fillStyle = "#dddddd";

  ctx.beginPath();

  ctx.arc(
   screenX,
   screenY + boat.hookLength,
   5,
   0,
   Math.PI * 2
  );

  ctx.fill();

  ctx.fillStyle = "#654321";

  ctx.fillRect(
   screenX - 25,
   screenY - 10,
   50,
   15
  );

 }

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

function getSeabedHeight(worldX) {
    return (

        // Average ocean depth
        2500

        // Massive ocean basins
        + Math.sin(worldX * 0.00008) * 3000

        // Large ridge systems
        + Math.sin(worldX * 0.0002) * 1500

        // Medium ridges
        + Math.sin(worldX * 0.001) * 800

        // Small detail
        + Math.sin(worldX * 0.01) * 150
    );
}

function getTrenchDepth(worldX) {

    let depth = 0;

    const trenches = [
        {
            x: 10000,
            width: 3000,
            depth: 1500
        },
        {
            x: -15000,
            width: 5000,
            depth: 2500
        }
    ];

    for (const trench of trenches) {

        const distance =
            Math.abs(worldX - trench.x);

        if (distance < trench.width) {

            const strength =
                Math.cos(
                    (distance / trench.width) *
                    Math.PI * 0.5
                );

            depth +=
                strength * trench.depth;
        }
    }

    return depth;
}

function getSeabedY(worldX) {
    const baseY =
        800 - camera.y + canvas.height * 0.55;

    const ridge =
        Math.sin(
            (worldX * 0.01) +
            (camera.x * 0.002)
        ) * 40
        +
        Math.sin(
            (worldX * 0.03) +
            (camera.x * 0.001)
        ) * 20;

    return baseY + ridge;
}

function drawSeabed() {

    ctx.fillStyle = "#142028";

    ctx.beginPath();

    ctx.moveTo(0, canvas.height);

    for (let x = 0; x <= canvas.width; x += 40) {

        const worldX =
            x + camera.x - canvas.width / 2;

        const worldY =
            getSeabedHeight(worldX);

        const screenY =
            worldY - camera.y + canvas.height / 2;

        ctx.lineTo(
            x,
            screenY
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

const foodFish = [];

for (let i = 0; i < 250; i++) {

 let spawnY;

 const roll = Math.random();

 if (roll < 0.25) {
  spawnY = 100 + Math.random() * 1000;
 }
 else if (roll < 0.5) {
  spawnY = 1000 + Math.random() * 2000;
 }
 else if (roll < 0.75) {
  spawnY = 3000 + Math.random() * 3000;
 }
 else {
  spawnY = 6000 + Math.random() * 4000;
 }

 foodFish.push({
  x: (Math.random() - 0.5) * 20000,
  y: spawnY,
  size: 6
 });

}

const predators = [];

for (let i = 0; i < 25; i++) {

 let species;
 let color;
 let predatorMass;
 let predatorSpeed;
 let predatorSize;

 const roll = Math.random();

 if (roll < 0.4) {

  species = "Barracuda";
  color = "#ffcc44";
  predatorMass = 50;
  predatorSpeed = 4;
  predatorSize = 12;

 }

 else if (roll < 0.8) {

  species = "Shark";
  color = "#ff5555";
  predatorMass = 150;
  predatorSpeed = 3;
  predatorSize = 20;

 }

 else {

  species = "Alpha";
  color = "#aa44ff";
  predatorMass = 500;
  predatorSpeed = 2;
  predatorSize = 30;

 }

 predators.push({

  x: (Math.random() - 0.5) * 15000,

  y: 500 + Math.random() * 12000,

  species: species,

  color: color,

  biomass:
   predatorMass +
   Math.random() * predatorMass,

  speed: predatorSpeed,

  size: predatorSize,

  vx: 0,

  vy: 0

 });

}

const fishingBoats = [];

for (let i = 0; i < 8; i++) {

 const roll = Math.random();

 let type;
 let hookLength;
 let speed;
 let color;

 if (roll < 0.6) {

  type = "Fishing Boat";
  hookLength = 150;
  speed = 0.7;
  color = "#654321";

 }

 else if (roll < 0.9) {

  type = "Trawler";
  hookLength = 350;
  speed = 0.5;
  color = "#555555";

 }

 else {

  type = "Factory Ship";
  hookLength = 700;
  speed = 0.3;
  color = "#333333";

 }

 fishingBoats.push({

  type,

  x:
   (Math.random() - 0.5) * 30000,

  hookLength,

  speed,

  color

 });

}

const miniBosses = [

 {

  x: 6000,

  y: 3000,

  biomass: 2000,

  size: 60,

  speed: 1.5,

  color: "#ff00ff",

  angle: 0,

  vx: 0,

  vy: 0

 }

];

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

function updatePredators() {

 for (const predator of predators) {

  const playerDistance =
   Math.hypot(
    fish.x - predator.x,
    fish.y - predator.y
   );

   if (predator.targetX === undefined) {

 predator.targetX =
  predator.x +
  (Math.random() - 0.5) * 2000;

 predator.targetY =
  predator.y +
  (Math.random() - 0.5) * 1000;

}

  let target = null;

  if (
 predator.biomass >
 biomass * 1.25 &&
 playerDistance < 1200
) {

 target = fish;

}

else if (
 biomass >
 predator.biomass * 1.5 &&
 playerDistance < 800
) {

 target = {

  x:
   predator.x -
   (fish.x - predator.x),

  y:
   predator.y -
   (fish.y - predator.y)

 };

}

  else {

 if (
  Math.hypot(
   predator.targetX - predator.x,
   predator.targetY - predator.y
  ) < 100
 ) {

  predator.targetX =
   predator.x +
   (Math.random() - 0.5) * 3000;

  predator.targetY =
   predator.y +
   (Math.random() - 0.5) * 1500;

 }

 target = {

  x: predator.targetX,

  y: predator.targetY

 };

 let nearestDistance = Infinity;

 for (const food of foodFish) {

  const d =
   Math.hypot(
    food.x - predator.x,
    food.y - predator.y
   );

  if (d < 500 && d < nearestDistance) {

   nearestDistance = d;

   target = food;

  }

 }

}

  if (target) {

   const dx =
    target.x - predator.x;

   const dy =
    target.y - predator.y;

   const dist =
    Math.hypot(dx, dy);

   if (dist > 0) {

    predator.vx =
     dx / dist *
     predator.speed;

    predator.vy =
     dy / dist *
     predator.speed;

   }

  }

  predator.x += predator.vx;
predator.y += predator.vy;

predator.angle =
 Math.atan2(
  predator.vy,
  predator.vx
 );

for (
 let i = foodFish.length - 1;
 i >= 0;
 i--
) {

 const food = foodFish[i];

 const distance =
  Math.hypot(
   food.x - predator.x,
   food.y - predator.y
  );

 if (distance < 25) {

 predator.biomass += 2;

 foodFish.splice(i, 1);

}

}

const attackDistance =
 Math.hypot(
  fish.x - predator.x,
  fish.y - predator.y
 );

if (
 predator.biomass >
 biomass * 1.25 &&
 attackDistance < 40
) {

 gameOver = true;

}

}
 

}

function updateFishingBoats() {

    for (const boat of fishingBoats) {

        boat.x += boat.speed;

        const hookX = boat.x; 

        const hookY =
            camera.y -
            (canvas.height / 2) +
            80 +
            boat.hookLength;

        if (boat.type === "Factory Ship") {

            const netLeft = boat.x - 200;
            const netRight = boat.x + 200;
            const netTop = hookY;
            const netBottom = hookY + 30;

            if (
                fish.x > netLeft &&
                fish.x < netRight &&
                fish.y > netTop &&
                fish.y < netBottom
            ) {

                killedBy = "FACTORY SHIP NET";
                gameOver = true;

            }

        } else {

            const distance = Math.hypot(
                fish.x - hookX,
                fish.y - hookY
            );

            if (distance < 40) {

                killedBy = boat.type;
                gameOver = true;

            }

        }

    }

}

function maintainFoodPopulation() {

 while (foodFish.length < 300) {

  const schoolX =
   fish.x +
   (Math.random() - 0.5) * 5000;

  const schoolY =
   fish.y +
   (Math.random() - 0.5) * 2500;

  const schoolSize =
   5 + Math.floor(Math.random() * 15);

  for (
   let i = 0;
   i < schoolSize;
   i++
  ) {

   foodFish.push({

    x:
     schoolX +
     (Math.random() - 0.5) * 150,

    y:
     schoolY +
     (Math.random() - 0.5) * 150,

    size: 6

   });

  }

 }

}

function updateFoodFish() {

 for (const food of foodFish) {

  if (food.vx === undefined) {

   food.vx =
    (Math.random() - 0.5) * 1.2;

   food.vy =
    (Math.random() - 0.5) * 0.6;

  }

  food.x += food.vx;
  food.y += food.vy;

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

    
maintainFoodPopulation();

updateFish();

updateFoodFish();

updatePredators();
updateFishingBoats();


drawFog();

drawAmbientFish();

drawDeepEyes();

drawSeabed();

drawCorals();

drawWhaleBones();

drawFoodFish();

drawPredators();
drawFishingBoats();


drawFish();

drawDepth();

drawBiomass();

drawStage();

if (gameOver) {

 ctx.fillStyle =
  "rgba(0,0,0,0.7)";

 ctx.fillRect(
  0,
  0,
  canvas.width,
  canvas.height
 );

 ctx.fillStyle = "#ff4444";

 ctx.font = "64px Arial";

 ctx.textAlign = "center";

 ctx.fillText(
  `YOU WERE CAUGHT BY ${killedBy}`,
  canvas.width / 2,
  canvas.height / 2
 );

}

requestAnimationFrame(gameLoop); 

}


gameLoop();
