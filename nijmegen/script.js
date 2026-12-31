
// =====================================================
// SOMEWHERE WE BELONG — FOR BUKET
// NIJMEGEN, THE NETHERLANDS
// =====================================================


// =====================================================
// CANVAS SETUP
// =====================================================

const landscapeCanvas =
    document.getElementById("landscape");

const lightingCanvas =
    document.getElementById("lighting");

const particleCanvas =
    document.getElementById("particles");

const landscapeCtx =
    landscapeCanvas.getContext("2d");

const lightCtx =
    lightingCanvas.getContext("2d");

const ctx =
    particleCanvas.getContext("2d");

const scene =
    document.getElementById("scene");

const loading =
    document.getElementById("loading");

const dedication =
    document.querySelector(".dedication");

let W = 1104;
let H = 1472;

const TAU = Math.PI * 2;


// =====================================================
// PERSONALISATION
// =====================================================

const CONFIG = {

    image: "nijmegen.jpg",

    brightness: 1.30,

    saturation: 1.12,

    cellWidth: 5,

    cellHeight: 8,

    purple: [

        "#512478",
        "#663399",
        "#8245ba",
        "#9670b9",
        "#b18cda",
        "#c29ae8"

    ],

    lavender: [

        "#c29ae8",
        "#d7b8f5",
        "#e8d9fa",
        "#f4eaff"

    ],

    gold: [

        "#c9a875",
        "#d9b887",
        "#f2d9ad",
        "#fff0d5"

    ]

};


// =====================================================
// GENERAL UTILITIES
// =====================================================

function random(min, max) {

    return min + Math.random() * (max - min);

}

function clamp(value, min, max) {

    return Math.max(
        min,
        Math.min(max, value)
    );

}

function choose(array) {

    return array[
        Math.floor(Math.random() * array.length)
    ];

}

function hexToRGB(hex) {

    const value = parseInt(
        hex.replace("#", ""),
        16
    );

    return {

        r: (value >> 16) & 255,

        g: (value >> 8) & 255,

        b: value & 255

    };

}

function rgba(colour, alpha) {

    return `rgba(
        ${colour.r},
        ${colour.g},
        ${colour.b},
        ${clamp(alpha, 0, 1)}
    )`;

}


// =====================================================
// OFFSCREEN ASCII CANVAS
// =====================================================

const asciiCanvas =
    document.createElement("canvas");

const asciiCtx =
    asciiCanvas.getContext("2d");

const photograph = new Image();

let artworkReady = false;

let waterCells = [];


// =====================================================
// RIVER BOUNDARIES
// =====================================================

// Approximate water area in the Nijmegen photograph.
// Prevents reflections appearing on the bridge or shore.

function isWater(x, y) {

    const nx = x / W;
    const ny = y / H;

    if (ny < 0.61 || ny > 1) return false;

    let leftEdge;

    if (ny < 0.66) {

        leftEdge = 0.43;

    } else if (ny < 0.78) {

        leftEdge = 0.43 -
            (ny - 0.66) * 2.5;

    } else {

        leftEdge = Math.max(
            0,
            0.13 - (ny - 0.78) * 1.2
        );

    }

    let rightEdge = 1;

    if (ny > 0.69 && ny < 0.76) {

        rightEdge = 0.94;

    }

    return nx > leftEdge && nx < rightEdge;

}


// =====================================================
// HIGH DETAIL ASCII CONVERSION
// =====================================================

function createASCIIArtwork() {

    const cellW = CONFIG.cellWidth;
    const cellH = CONFIG.cellHeight;

    const cols = Math.ceil(W / cellW);
    const rows = Math.ceil(H / cellH);

    const sampleCanvas =
        document.createElement("canvas");

    sampleCanvas.width = cols;
    sampleCanvas.height = rows;

    const sampleCtx =
        sampleCanvas.getContext("2d", {

            willReadFrequently: true

        });

    sampleCtx.drawImage(
        photograph,
        0, 0,
        cols, rows
    );

    const pixels = sampleCtx.getImageData(
        0, 0,
        cols, rows
    ).data;

    const characters =
        " .,:;irsXA253hMHGS#9B&@";

    asciiCtx.fillStyle = "#000000";

    asciiCtx.fillRect(0, 0, W, H);

    asciiCtx.font =
        `${cellH}px monospace`;

    asciiCtx.textBaseline = "top";

    waterCells = [];


    function brighten(value) {

        return Math.round(

            clamp(

                Math.pow(
                    clamp(value, 0, 255) / 255,
                    0.85
                ) *

                255 *

                CONFIG.brightness,

                0, 255

            )

        );

    }


    for (let y = 0; y < rows; y++) {

        for (let x = 0; x < cols; x++) {

            const index =
                (y * cols + x) * 4;

            let r = pixels[index];
            let g = pixels[index + 1];
            let b = pixels[index + 2];

            const brightness =

                (
                    r * 0.299 +
                    g * 0.587 +
                    b * 0.114
                ) / 255;

            const detail =
                Math.pow(brightness, 0.70);

            const charIndex = Math.floor(

                detail *
                (characters.length - 1)

            );


            // Preserve the original sunset colours.

            const average = (r + g + b) / 3;

            r = average +
                (r - average) * CONFIG.saturation;

            g = average +
                (g - average) * CONFIG.saturation;

            b = average +
                (b - average) * CONFIG.saturation;

            r = brighten(r);
            g = brighten(g);
            b = brighten(b);

            const colour = { r, g, b };

            const px = x * cellW;
            const py = y * cellH;


            // Faint background for additional detail.

            asciiCtx.fillStyle =
                rgba(colour, 0.16);

            asciiCtx.fillRect(
                px, py,
                cellW, cellH
            );


            // Draw the coloured ASCII character.

            asciiCtx.fillStyle =
                rgba(colour, 1);

            asciiCtx.fillText(

                characters[charIndex],

                px, py

            );


            // Save selected river characters
            // for the animated water effect.

            if (

                isWater(px, py) &&

                brightness > 0.15 &&

                Math.random() < 0.16

            ) {

                waterCells.push({

                    x: px,

                    y: py,

                    char: characters[charIndex],

                    colour: colour,

                    phase: random(0, TAU),

                    speed: random(0.5, 1.5)

                });

            }

        }

    }

}


// =====================================================
// ANIMATION VARIABLES
// =====================================================

let elapsed = 0;

let lastTime = 0;

let nextFirework = 0.5;

let stars = [];

let rockets = [];

let sparks = [];

let reflections = [];


// =====================================================
// LIVING RIVER
// =====================================================

function drawWater(time) {

    landscapeCtx.font =
        `${CONFIG.cellHeight}px monospace`;

    landscapeCtx.textBaseline = "top";

    for (const cell of waterCells) {

        const wave = Math.sin(

            time * cell.speed +

            cell.x * 0.025 +

            cell.y * 0.035 +

            cell.phase

        );

        if (wave > 0.25) {

            const alpha =
                (wave - 0.25) * 0.65;

            landscapeCtx.fillStyle =
                `rgba(245, 222, 190, ${alpha})`;

            landscapeCtx.fillText(

                cell.char,

                cell.x,

                cell.y

            );

        }

    }

}


// =====================================================
// FLOATING LAVENDER STARDUST
// =====================================================

class Stardust {

    constructor() {

        this.reset(true);

    }

    reset(initial = false) {

        this.x = random(0, W);

        this.y = random(0, H * 0.56);

        this.vx = random(-7, 7);

        this.vy = random(-10, -2);

        this.size = random(0.6, 2.4);

        this.phase = random(0, TAU);

        this.life = random(8, 18);

        this.age = initial

            ? random(0, this.life * 0.8)

            : 0;

        this.colour = hexToRGB(

            choose(CONFIG.lavender)

        );

    }

    update(dt, time) {

        this.age += dt;

        this.x += (

            this.vx +

            Math.sin(time * 0.5 + this.phase) * 6

        ) * dt;

        this.y += this.vy * dt;

        if (

            this.age > this.life ||

            this.y < -20 ||

            this.x < -20 ||

            this.x > W + 20

        ) {

            this.reset();

        }

    }

    draw(time) {

        const fadeIn =
            clamp(this.age / 2, 0, 1);

        const fadeOut =
            clamp((this.life - this.age) / 3, 0, 1);

        const twinkle =

            0.25 +

            Math.sin(
                time * 1.6 + this.phase
            ) ** 2 * 0.75;

        const alpha =

            fadeIn * fadeOut * twinkle * 0.85;

        ctx.fillStyle =
            rgba(this.colour, alpha);

        ctx.shadowColor =
            rgba(this.colour, alpha);

        ctx.shadowBlur = 9;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0, TAU
        );

        ctx.fill();

        ctx.shadowBlur = 0;

    }

}


// =====================================================
// FLOWING FIREWORK PARTICLES
// =====================================================

class Spark {

    constructor(x, y, angle, speed, colour, size) {

        this.x = x;
        this.y = y;

        this.vx = Math.cos(angle) * speed;

        this.vy = Math.sin(angle) * speed;

        this.colour = hexToRGB(colour);

        this.size = size;

        this.life = random(2.0, 4.0);

        this.maxLife = this.life;

        this.phase = random(0, TAU);

        this.trail = [];

        this.dead = false;

    }

    update(dt) {

        this.trail.push({

            x: this.x,

            y: this.y

        });

        if (this.trail.length > 26) {

            this.trail.shift();

        }


        // Gradually slow down the particles.

        const drag =
            Math.pow(0.984, dt * 60);

        this.vx *= drag;

        this.vy *= drag;


        // Gravity creates cascading trails.

        this.vy += 42 * dt;

        this.x += this.vx * dt;

        this.y += this.vy * dt;

        this.life -= dt;

        if (this.life <= 0) {

            this.dead = true;

        }

    }

    draw(time) {

        const remaining = clamp(

            this.life / this.maxLife,

            0, 1

        );

        const flicker =

            0.65 +

            Math.sin(
                time * 9 + this.phase
            ) ** 2 * 0.35;

        const alpha =

            Math.pow(remaining, 0.65) *

            flicker;


        // Long luminous trails.

        if (this.trail.length > 1) {

            const first = this.trail[0];

            const gradient =
                ctx.createLinearGradient(

                    first.x,
                    first.y,

                    this.x,
                    this.y

                );

            gradient.addColorStop(

                0,

                rgba(this.colour, 0)

            );

            gradient.addColorStop(

                1,

                rgba(this.colour, alpha)

            );

            ctx.strokeStyle = gradient;

            ctx.lineWidth = this.size;

            ctx.lineCap = "round";

            ctx.beginPath();

            ctx.moveTo(first.x, first.y);

            for (const point of this.trail) {

                ctx.lineTo(point.x, point.y);

            }

            ctx.lineTo(this.x, this.y);

            ctx.stroke();

        }


        // Glowing particle head.

        ctx.fillStyle =
            rgba(this.colour, alpha);

        ctx.shadowColor =
            rgba(this.colour, alpha);

        ctx.shadowBlur = 7;

        ctx.beginPath();

        ctx.arc(

            this.x,

            this.y,

            this.size,

            0, TAU

        );

        ctx.fill();

        ctx.shadowBlur = 0;

    }

}


// =====================================================
// FIREWORK REFLECTIONS IN THE RIVER
// =====================================================

class RiverReflection {

    constructor(x, colour, scale) {

        this.x = x;

        this.colour = hexToRGB(colour);

        this.scale = scale;

        this.age = 0;

        this.life = random(3.0, 4.8);

        this.phase = random(0, TAU);

        this.lines = [];

        for (let i = 0; i < 100; i++) {

            this.lines.push({

                y: random(0.62, 0.99) * H,

                offset: random(-1, 1),

                width: random(5, 28),

                phase: random(0, TAU)

            });

        }

    }

    update(dt) {

        this.age += dt;

    }

    draw(time) {

        const fadeIn =
            clamp(this.age / 0.5, 0, 1);

        const fadeOut =
            clamp(1 - this.age / this.life, 0, 1);

        const alpha = fadeIn * fadeOut;

        for (const line of this.lines) {

            const depth =

                (line.y / H - 0.60) / 0.40;

            const spread =

                (12 + depth * 90) *

                this.scale;

            const ripple = Math.sin(

                time * 2.2 +

                line.y * 0.055 +

                line.phase

            );

            const x =

                this.x +

                line.offset * spread +

                ripple * 14;

            const y = line.y;

            const width =

                line.width *

                (0.4 + depth) *

                this.scale;

            if (

                !isWater(x, y) ||

                !isWater(x + width, y)

            ) continue;

            const shimmer =

                0.2 +

                Math.sin(
                    time * 3 + line.phase
                ) ** 2 * 0.8;

            const opacity =

                alpha *

                shimmer *

                0.5;

            const gradient =
                ctx.createLinearGradient(

                    x, y,

                    x + width, y

                );

            gradient.addColorStop(

                0,

                rgba(this.colour, 0)

            );

            gradient.addColorStop(

                0.5,

                rgba(this.colour, opacity)

            );

            gradient.addColorStop(

                1,

                rgba(this.colour, 0)

            );

            ctx.strokeStyle = gradient;

            ctx.lineWidth =
                1 + depth * 1.5;

            ctx.beginPath();

            ctx.moveTo(x, y);

            ctx.lineTo(x + width, y);

            ctx.stroke();

        }

    }

}


// =====================================================
// MULTILAYER FIREWORK EXPLOSIONS
// =====================================================

function explode(x, y, scale = 1) {

    const layers = [

        {

            count: 110,

            speed: 190,

            palette: CONFIG.purple

        },

        {

            count: 85,

            speed: 135,

            palette: CONFIG.lavender

        },

        {

            count: 55,

            speed: 85,

            palette: CONFIG.purple

        },

        {

            count: 35,

            speed: 45,

            palette: CONFIG.gold

        }

    ];


    // Prevent too many particles accumulating.

    if (sparks.length > 1800) {

        sparks.splice(
            0,
            sparks.length - 1500
        );

    }


    for (const layer of layers) {

        for (let i = 0; i < layer.count; i++) {

            const angle =

                i / layer.count * TAU +

                random(-0.10, 0.10);

            const speed =

                layer.speed *

                scale *

                random(0.8, 1.2);

            sparks.push(

                new Spark(

                    x,

                    y,

                    angle,

                    speed,

                    choose(layer.palette),

                    random(0.8, 2.1)

                )

            );

        }

    }


    // Add corresponding reflections to the river.

    reflections.push(

        new RiverReflection(

            x,

            choose(CONFIG.purple),

            scale

        )

    );

    reflections.push(

        new RiverReflection(

            x,

            choose(CONFIG.lavender),

            scale * 0.8

        )

    );

}


// =====================================================
// RISING FIREWORK ROCKETS
// =====================================================

class Rocket {

    constructor() {

        this.x = random(

            W * 0.19,

            W * 0.81

        );

        this.y = H * 0.47;

        this.targetY = random(

            H * 0.14,

            H * 0.30

        );

        this.speed = random(260, 370);

        this.trail = [];

        this.dead = false;

    }

    update(dt) {

        this.trail.push({

            x: this.x,

            y: this.y

        });

        if (this.trail.length > 24) {

            this.trail.shift();

        }

        this.y -= this.speed * dt;

        if (this.y <= this.targetY) {

            this.y = this.targetY;

            explode(

                this.x,

                this.y,

                random(0.85, 1.2)

            );

            this.dead = true;

        }

    }

    draw() {

        if (this.trail.length < 2) return;

        const first = this.trail[0];

        const gradient =
            ctx.createLinearGradient(

                first.x,

                first.y,

                this.x,

                this.y

            );

        gradient.addColorStop(

            0,

            "rgba(102,51,153,0)"

        );

        gradient.addColorStop(

            1,

            "rgba(232,217,250,0.95)"

        );

        ctx.strokeStyle = gradient;

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(first.x, first.y);

        for (const point of this.trail) {

            ctx.lineTo(point.x, point.y);

        }

        ctx.lineTo(this.x, this.y);

        ctx.stroke();

        ctx.fillStyle = "#e8d9fa";

        ctx.shadowColor = "#c29ae8";

        ctx.shadowBlur = 10;

        ctx.beginPath();

        ctx.arc(this.x, this.y, 2.5, 0, TAU);

        ctx.fill();

        ctx.shadowBlur = 0;

    }

}


// =====================================================
// PURPLE SKY ATMOSPHERE
// =====================================================

function drawSky(time) {

    lightCtx.clearRect(0, 0, W, H);

    const pulse =

        0.65 +

        Math.sin(time * 0.3) * 0.2;

    const gradient =
        lightCtx.createLinearGradient(

            0, 0,

            0, H * 0.52

        );

    gradient.addColorStop(

        0,

        `rgba(33, 13, 53, ${pulse * 0.24})`

    );

    gradient.addColorStop(

        0.45,

        `rgba(102, 51, 153, ${pulse * 0.13})`

    );

    gradient.addColorStop(

        1,

        "rgba(0,0,0,0)"

    );

    lightCtx.fillStyle = gradient;

    lightCtx.fillRect(

        0, 0,

        W, H * 0.52

    );

}


// =====================================================
// GOLDEN SUNSET GLOW
// =====================================================

function drawSunset(time) {

    const pulse =

        0.7 +

        Math.sin(time * 0.4) * 0.2;

    const glow =
        lightCtx.createRadialGradient(

            W * 0.55,

            H * 0.49,

            0,

            W * 0.55,

            H * 0.49,

            W * 0.65

        );

    glow.addColorStop(

        0,

        `rgba(255, 204, 130, ${pulse * 0.09})`

    );

    glow.addColorStop(

        1,

        "rgba(0,0,0,0)"

    );

    lightCtx.fillStyle = glow;

    lightCtx.fillRect(0, 0, W, H);

}


// =====================================================
// FIREWORK ILLUMINATION
// =====================================================

function drawFireworkGlow() {

    for (let i = 0; i < sparks.length; i += 50) {

        const spark = sparks[i];

        if (spark.dead) continue;

        const alpha = clamp(

            spark.life / spark.maxLife,

            0, 1

        ) * 0.035;

        const radius = W * 0.12;

        const glow =
            lightCtx.createRadialGradient(

                spark.x,

                spark.y,

                0,

                spark.x,

                spark.y,

                radius

            );

        glow.addColorStop(

            0,

            rgba(spark.colour, alpha)

        );

        glow.addColorStop(

            1,

            rgba(spark.colour, 0)

        );

        lightCtx.fillStyle = glow;

        lightCtx.fillRect(

            spark.x - radius,

            spark.y - radius,

            radius * 2,

            radius * 2

        );

    }

}


// =====================================================
// DRAW THE ORIGINAL ASCII PHOTOGRAPH
// =====================================================

function drawLandscape(time) {

    landscapeCtx.fillStyle = "#000000";

    landscapeCtx.fillRect(0, 0, W, H);

    landscapeCtx.drawImage(

        asciiCanvas,

        0, 0

    );

    drawWater(time);

}


// =====================================================
// INITIALISE THE ENVIRONMENT
// =====================================================

function createEnvironment() {

    stars = [];

    rockets = [];

    sparks = [];

    reflections = [];

    for (let i = 0; i < 85; i++) {

        stars.push(new Stardust());

    }

}


// =====================================================
// MAIN ANIMATION LOOP
// =====================================================

function animate(timestamp) {

    if (!artworkReady) return;

    if (!lastTime) {

        lastTime = timestamp;

    }

    const dt = Math.min(

        (timestamp - lastTime) / 1000,

        0.05

    );

    lastTime = timestamp;

    elapsed += dt;


    // Original full-colour ASCII landscape.

    drawLandscape(elapsed);


    // Atmospheric lighting.

    drawSky(elapsed);

    drawSunset(elapsed);

    drawFireworkGlow();


    // Clear the previous animation frame.

    ctx.clearRect(0, 0, W, H);

    ctx.globalCompositeOperation = "lighter";


    // Animated river reflections.

    for (const reflection of reflections) {

        reflection.update(dt);

        reflection.draw(elapsed);

    }

    reflections = reflections.filter(

        reflection =>
            reflection.age < reflection.life

    );


    // Floating lavender particles.

    for (const star of stars) {

        star.update(dt, elapsed);

        star.draw(elapsed);

    }


    // Automatically launch fireworks.

    if (elapsed >= nextFirework) {

        rockets.push(new Rocket());

        if (Math.random() < 0.4) {

            rockets.push(new Rocket());

        }

        nextFirework =

            elapsed + random(2.8, 4.5);

    }


    // Restrict fireworks to the sky,
    // keeping the bridge and river unobstructed.

    ctx.save();

    ctx.beginPath();

    ctx.rect(0, 0, W, H * 0.47);

    ctx.clip();


    // Rising rockets.

    for (const rocket of rockets) {

        rocket.update(dt);

        if (!rocket.dead) {

            rocket.draw();

        }

    }

    rockets = rockets.filter(

        rocket => !rocket.dead

    );


    // Multilayer fireworks.

    for (const spark of sparks) {

        spark.update(dt);

        if (!spark.dead) {

            spark.draw(elapsed);

        }

    }

    sparks = sparks.filter(

        spark => !spark.dead

    );

    ctx.restore();

    ctx.globalCompositeOperation = "source-over";

    requestAnimationFrame(animate);

}


// =====================================================
// AUTOMATIC IMAGE SIZING
// =====================================================

function fitArtwork() {

    const ratio =

        photograph.naturalWidth /

        photograph.naturalHeight;

    const availableHeight = Math.max(

        150,

        window.innerHeight -

        dedication.offsetHeight -

        48

    );

    const displayWidth = Math.min(

        window.innerWidth * 0.94,

        1100,

        availableHeight * ratio

    );

    scene.style.width =
        `${displayWidth}px`;

    scene.style.aspectRatio =

        `${photograph.naturalWidth} / ${photograph.naturalHeight}`;

}


// =====================================================
// INTERACTIVE FIREWORKS
// =====================================================

scene.addEventListener("click", function (event) {

    if (!artworkReady) return;

    const rect =
        scene.getBoundingClientRect();

    const x =

        (event.clientX - rect.left) /

        rect.width * W;

    const y =

        (event.clientY - rect.top) /

        rect.height * H;

    explode(

        clamp(x, W * 0.18, W * 0.82),

        clamp(y, H * 0.13, H * 0.32),

        1.15

    );

});


// =====================================================
// START THE ARTWORK
// =====================================================

photograph.onload = function () {

    try {

        const ratio =

            photograph.naturalWidth /

            photograph.naturalHeight;


        // Preserve the exact photograph proportions.

        W = Math.round(

            Math.min(1470, 1470 * ratio)

        );

        H = Math.round(W / ratio);


        // Resize all canvas layers.

        for (const canvas of [

            landscapeCanvas,

            lightingCanvas,

            particleCanvas,

            asciiCanvas

        ]) {

            canvas.width = W;

            canvas.height = H;

        }


        // Fit the artwork to the browser.

        fitArtwork();

        window.addEventListener(

            "resize",

            fitArtwork

        );


        // Create the original ASCII landscape.

        createASCIIArtwork();

        createEnvironment();


        // Display the photograph immediately.

        landscapeCtx.drawImage(

            asciiCanvas,

            0, 0

        );

        loading.style.display = "none";

        artworkReady = true;


        // Start the animation.

        requestAnimationFrame(animate);

    } catch (error) {

        loading.style.display = "block";

        loading.textContent =

            "Artwork error: " + error.message;

        console.error(error);

    }

};


// =====================================================
// IMAGE ERROR HANDLING
// =====================================================

photograph.onerror = function () {

    loading.textContent =

        "Please place nijmegen.jpg in your project folder.";

};


// Load the original Nijmegen photograph.

photograph.src = CONFIG.image;
