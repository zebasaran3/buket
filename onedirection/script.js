
// =====================================================
// ONE DIRECTION — FOR BUKET
// LIVING ASCII MEMORIES
// =====================================================


// =====================================================
// CANVAS SETUP
// =====================================================

const portraitCanvas =
    document.getElementById("portrait");

const particleCanvas =
    document.getElementById("particles");

const portraitCtx =
    portraitCanvas.getContext("2d");

const ctx =
    particleCanvas.getContext("2d");

const scene =
    document.getElementById("scene");

const loading =
    document.getElementById("loading");

const TAU = Math.PI * 2;

let W = 1800;
let H = 1017;


// =====================================================
// PERSONALISATION
// =====================================================

const CONFIG = {

    image: "onedirection.jpg",

    brightness: 1.30,

    saturation: 1.08,

    purpleTint: 0.13,

    cellWidth: 4,

    cellHeight: 7,

    particleCount: 110,

    palette: [

        "#28143e",

        "#51277c",

        "#8051b5",

        "#a476d2",

        "#b38bdd",

        "#dcc4f5"

    ]

};


// =====================================================
// UTILITIES
// =====================================================

function random(min, max) {

    return min + Math.random() * (max - min);

}

function clamp(value, min, max) {

    return Math.max(min, Math.min(max, value));

}

function choose(array) {

    return array[
        Math.floor(Math.random() * array.length)
    ];

}

function hexToRGB(hex) {

    const value = parseInt(hex.slice(1), 16);

    return {

        r: (value >> 16) & 255,

        g: (value >> 8) & 255,

        b: value & 255

    };

}

function rgba(colour, alpha) {

    return `rgba(${Math.round(colour.r)},${Math.round(colour.g)},${Math.round(colour.b)},${clamp(alpha, 0, 1)})`;

}


// =====================================================
// PHOTOGRAPH
// =====================================================

const photograph = new Image();

const asciiCanvas =
    document.createElement("canvas");

const asciiCtx =
    asciiCanvas.getContext("2d");

let artworkReady = false;

let shimmeringCells = [];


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

    asciiCtx.font = `${cellH}px monospace`;

    asciiCtx.textBaseline = "top";

    shimmeringCells = [];


    function brighten(value) {

        return clamp(

            Math.pow(

                clamp(value, 0, 255) / 255,

                0.75

            ) *

            255 *

            CONFIG.brightness,

            0, 255

        );

    }


    for (let y = 0; y < rows; y++) {

        for (let x = 0; x < cols; x++) {

            const index = (y * cols + x) * 4;

            let r = pixels[index];

            let g = pixels[index + 1];

            let b = pixels[index + 2];


            const luminance = (

                r * 0.299 +

                g * 0.587 +

                b * 0.114

            ) / 255;


            // Preserve details in dark areas.

            const detail =
                Math.pow(luminance, 0.70);


            const charIndex = Math.floor(

                detail *

                (characters.length - 1)

            );


            const character =
                characters[charIndex];

            const px = x * cellW;

            const py = y * cellH;


            // Preserve original photographic colours.

            const average = (r + g + b) / 3;

            r = average +

                (r - average) * CONFIG.saturation;

            g = average +

                (g - average) * CONFIG.saturation;

            b = average +

                (b - average) * CONFIG.saturation;


            // Brighten the recording studio.

            r = brighten(r);

            g = brighten(g);

            b = brighten(b);


            // Subtle violet undertones.

            const tint =

                CONFIG.purpleTint *

                (1 - luminance * 0.65);


            r = r * (1 - tint) + 150 * tint;

            g = g * (1 - tint) + 85 * tint;

            b = b * (1 - tint) + 210 * tint;


            // Keep skin tones natural.

            if (

                pixels[index] >

                pixels[index + 2] * 1.2 &&

                luminance > 0.35

            ) {

                r = r * 0.85 +

                    brighten(pixels[index]) * 0.15;

                g = g * 0.85 +

                    brighten(pixels[index + 1]) * 0.15;

                b = b * 0.85 +

                    brighten(pixels[index + 2]) * 0.15;

            }


            const colour = {

                r: clamp(r, 0, 255),

                g: clamp(g, 0, 255),

                b: clamp(b, 0, 255)

            };


            // Soft background for image visibility.

            asciiCtx.fillStyle =
                rgba(colour, 0.20);

            asciiCtx.fillRect(

                px, py,

                cellW, cellH

            );


            // Draw the ASCII character.

            asciiCtx.fillStyle =
                rgba(colour, 1);

            asciiCtx.fillText(

                character,

                px, py

            );


            // Selected characters shimmer gently.

            if (

                luminance > 0.35 &&

                Math.random() < 0.025

            ) {

                shimmeringCells.push({

                    x: px,

                    y: py,

                    char: character,

                    phase: random(0, TAU),

                    speed: random(0.4, 1.5)

                });

            }

        }

    }

}


// =====================================================
// LIVING ASCII PORTRAIT
// =====================================================

function drawPortrait(time) {

    portraitCtx.drawImage(

        asciiCanvas,

        0, 0

    );

    portraitCtx.font =
        `${CONFIG.cellHeight}px monospace`;

    portraitCtx.textBaseline = "top";


    for (const cell of shimmeringCells) {

        const wave = Math.sin(

            time * cell.speed +

            cell.phase

        );


        if (wave > 0.55) {

            portraitCtx.fillStyle =

                `rgba(199,160,238,${wave * 0.25})`;

            portraitCtx.fillText(

                cell.char,

                cell.x,

                cell.y

            );

        }

    }

}


// =====================================================
// FLOATING PURPLE PARTICLES
// =====================================================

class Stardust {

    constructor() {

        this.reset(true);

    }


    reset(initial = false) {

        this.x = random(0, W);

        this.y = initial

            ? random(0, H)

            : H + random(0, 30);

        this.vx = random(-6, 6);

        this.vy = random(-14, -4);

        this.size = random(0.5, 1.7);

        this.phase = random(0, TAU);

        this.colour = hexToRGB(

            choose(CONFIG.palette)

        );

        this.life = random(5, 12);

        this.maxLife = this.life;

    }


    update(dt, time) {

        this.x += (

            this.vx +

            Math.sin(

                time * 0.6 + this.phase

            ) * 5

        ) * dt;

        this.y += this.vy * dt;

        this.life -= dt;


        if (

            this.life <= 0 ||

            this.y < -20 ||

            this.x < -20 ||

            this.x > W + 20

        ) {

            this.reset();

        }

    }


    draw(time) {

        const fade = Math.sin(

            Math.PI *

            this.life / this.maxLife

        );


        const alpha = fade * (

            0.25 +

            Math.sin(

                time * 1.2 + this.phase

            ) ** 2 * 0.65

        );


        ctx.shadowColor =
            rgba(this.colour, alpha);

        ctx.shadowBlur = 8;

        ctx.fillStyle =
            rgba(this.colour, alpha);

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
// INTERACTIVE LAVENDER SPARKLES
// =====================================================

class Sparkle {

    constructor(x, y) {

        const angle = random(0, TAU);

        const speed = random(12, 65);

        this.x = x;

        this.y = y;

        this.vx = Math.cos(angle) * speed;

        this.vy = Math.sin(angle) * speed;

        this.size = random(0.7, 2.0);

        this.life = random(1.0, 2.5);

        this.maxLife = this.life;

        this.colour = hexToRGB(

            choose(CONFIG.palette.slice(2))

        );

    }


    update(dt) {

        this.x += this.vx * dt;

        this.y += this.vy * dt;

        this.vx *= Math.pow(0.98, dt * 60);

        this.vy *= Math.pow(0.98, dt * 60);

        this.life -= dt;

    }


    draw() {

        const alpha = clamp(

            this.life / this.maxLife,

            0, 1

        );


        ctx.shadowColor =
            rgba(this.colour, alpha);

        ctx.shadowBlur = 10;

        ctx.fillStyle =
            rgba(this.colour, alpha);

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
// ANIMATION VARIABLES
// =====================================================

let dust = [];

let sparkles = [];

let elapsed = 0;

let lastTime = 0;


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


    // The portrait remains bright.

    drawPortrait(elapsed);


    // Clear only the particle layer.

    ctx.clearRect(0, 0, W, H);

    ctx.globalCompositeOperation = "lighter";


    // Floating lavender dust.

    for (const particle of dust) {

        particle.update(dt, elapsed);

        particle.draw(elapsed);

    }


    // Interactive sparkles.

    for (const sparkle of sparkles) {

        sparkle.update(dt);

        if (sparkle.life > 0) {

            sparkle.draw();

        }

    }


    sparkles = sparkles.filter(

        sparkle => sparkle.life > 0

    );


    ctx.globalCompositeOperation =
        "source-over";


    requestAnimationFrame(animate);

}


// =====================================================
// RESPONSIVE IMAGE SIZING
// =====================================================

function fitArtwork() {

    const ratio =

        photograph.naturalWidth /

        photograph.naturalHeight;


    const dedication =
        document.querySelector(".dedication");


    const reservedHeight =

        dedication.getBoundingClientRect().height

        + 85;


    const availableHeight = Math.max(

        100,

        window.innerHeight - reservedHeight

    );


    const displayWidth = Math.min(

        window.innerWidth * 0.95,

        1400,

        availableHeight * ratio

    );


    scene.style.width =

        `${displayWidth}px`;


    scene.style.aspectRatio =

        `${photograph.naturalWidth} / ${photograph.naturalHeight}`;

}


// =====================================================
// CLICK OR TAP FOR PURPLE SPARKLES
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


    for (let i = 0; i < 45; i++) {

        sparkles.push(

            new Sparkle(x, y)

        );

    }


    if (sparkles.length > 500) {

        sparkles.splice(

            0,

            sparkles.length - 500

        );

    }

});


// =====================================================
// INITIALISE ARTWORK
// =====================================================

photograph.onload = function () {

    try {

        const scale =

            1800 /

            Math.max(

                photograph.naturalWidth,

                photograph.naturalHeight

            );


        W = Math.round(

            photograph.naturalWidth * scale

        );


        H = Math.round(

            photograph.naturalHeight * scale

        );


        // Set canvas resolution.

        for (const canvas of [

            portraitCanvas,

            particleCanvas,

            asciiCanvas

        ]) {

            canvas.width = W;

            canvas.height = H;

        }


        // Preserve original photograph proportions.

        fitArtwork();


        window.addEventListener(

            "resize",

            fitArtwork

        );


        // Convert the image into ASCII characters.

        createASCIIArtwork();


        // Create floating purple particles.

        for (

            let i = 0;

            i < CONFIG.particleCount;

            i++

        ) {

            dust.push(new Stardust());

        }


        // Show the photograph immediately.

        portraitCtx.drawImage(

            asciiCanvas,

            0, 0

        );


        loading.style.display = "none";

        artworkReady = true;


        // Respect reduced-motion preferences.

        if (

            !window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches

        ) {

            requestAnimationFrame(animate);

        }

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

        "Please place onedirection.jpg in your project folder.";

};


// =====================================================
// LOAD PHOTOGRAPH
// =====================================================

photograph.src = CONFIG.image;

