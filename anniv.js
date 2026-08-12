/* =========================================================
   ERICKA — ANNIVERSAIRE MAGIQUE
   ========================================================= */

const openBtn = document.getElementById("openGiftBtn");
const mainCard = document.getElementById("mainCard");
const dreamShow = document.getElementById("dreamShow");
const canvas = document.getElementById("effectsCanvas");
const ctx = canvas.getContext("2d");
const bgMusic = document.getElementById("bgMusic");

let particles = [];
let fireworks = [];
let animationFrameId = null;
let isRunning = false;


/* =========================================================
   CANVAS
   ========================================================= */

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


/* =========================================================
   OUTILS
   ========================================================= */

function random(min, max) {
    return Math.random() * (max - min) + min;
}


/* =========================================================
   PARTICULE
   ========================================================= */

class Particle {

    constructor(
        x,
        y,
        color,
        angle,
        speed,
        type = "spark"
    ) {

        this.x = x;
        this.y = y;

        this.color = color;

        this.type = type;

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.alpha = 1;

        this.size =
            type === "firework"
                ? random(1.5, 3)
                : random(1, 3);

        this.gravity =
            type === "firework"
                ? 0.055
                : type === "heart"
                    ? -0.015
                    : 0.015;

        this.decay =
            type === "firework"
                ? random(0.008, 0.018)
                : type === "heart"
                    ? random(0.004, 0.009)
                    : random(0.004, 0.012);

        this.rotation =
            random(0, Math.PI * 2);

        this.rotationSpeed =
            random(-0.04, 0.04);
    }


    update() {

        this.vy += this.gravity;

        this.x += this.vx;
        this.y += this.vy;

        this.vx *= 0.985;
        this.vy *= 0.985;

        this.alpha -= this.decay;

        this.rotation += this.rotationSpeed;
    }


    draw() {

        ctx.save();

        ctx.globalAlpha =
            Math.max(this.alpha, 0);

        ctx.translate(this.x, this.y);

        ctx.rotate(this.rotation);

        if (this.type === "heart") {

            drawHeart(
                0,
                0,
                this.size * 2.5,
                this.color
            );

        } else if (this.type === "star") {

            drawStar(
                0,
                0,
                this.size * 2,
                this.color
            );

        } else {

            ctx.beginPath();

            ctx.arc(
                0,
                0,
                this.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = this.color;

            ctx.shadowBlur = 15;

            ctx.shadowColor = this.color;

            ctx.fill();
        }

        ctx.restore();
    }
}


/* =========================================================
   COEUR
   ========================================================= */

function drawHeart(x, y, size, color) {

    ctx.save();

    ctx.translate(x, y);

    ctx.scale(
        size / 10,
        size / 10
    );

    ctx.beginPath();

    ctx.moveTo(0, 8);

    ctx.bezierCurveTo(
        -12,
        -2,
        -10,
        -10,
        -4,
        -10
    );

    ctx.bezierCurveTo(
        0,
        -10,
        2,
        -7,
        0,
        -3
    );

    ctx.bezierCurveTo(
        2,
        -7,
        5,
        -10,
        9,
        -10
    );

    ctx.bezierCurveTo(
        15,
        -10,
        17,
        -2,
        7,
        8
    );

    ctx.lineTo(0, 14);

    ctx.closePath();

    ctx.fillStyle = color;

    ctx.shadowBlur = 20;

    ctx.shadowColor = color;

    ctx.fill();

    ctx.restore();
}


/* =========================================================
   ÉTOILE
   ========================================================= */

function drawStar(x, y, size, color) {

    ctx.save();

    ctx.translate(x, y);

    ctx.beginPath();

    for (let i = 0; i < 8; i++) {

        const angle =
            (Math.PI / 4) * i;

        const radius =
            i % 2 === 0
                ? size
                : size * 0.25;

        const px =
            Math.cos(angle) * radius;

        const py =
            Math.sin(angle) * radius;

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();

    ctx.fillStyle = color;

    ctx.shadowBlur = 20;

    ctx.shadowColor = color;

    ctx.fill();

    ctx.restore();
}


/* =========================================================
   FEU D'ARTIFICE
   ========================================================= */

class Firework {

    constructor(x = null, y = null) {

        this.x =
            x !== null
                ? x
                : random(
                    canvas.width * 0.15,
                    canvas.width * 0.85
                );

        this.y =
            canvas.height + 10;

        this.targetY =
            y !== null
                ? y
                : random(
                    canvas.height * 0.15,
                    canvas.height * 0.5
                );

        this.speed =
            random(7, 11);

        const colors = [
            "#ffd700",
            "#ff2a8d",
            "#ff79bd",
            "#ffffff",
            "#9b4dff"
        ];

        this.color =
            colors[
                Math.floor(
                    Math.random() * colors.length
                )
            ];

        this.exploded = false;
    }


    update() {

        if (this.exploded) return;

        this.y -= this.speed;

        this.speed *= 0.985;

        if (this.y <= this.targetY) {

            this.exploded = true;

            this.explode();
        }
    }


    draw() {

        if (this.exploded) return;

        ctx.save();

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = this.color;

        ctx.shadowBlur = 20;

        ctx.shadowColor = this.color;

        ctx.fill();

        ctx.restore();
    }


    explode() {

        /* Explosion circulaire */

        for (let i = 0; i < 75; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            const speed =
                random(1.5, 6);

            particles.push(
                new Particle(
                    this.x,
                    this.y,
                    this.color,
                    angle,
                    speed,
                    "firework"
                )
            );
        }


        /* Quelques étoiles */

        for (let i = 0; i < 12; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            particles.push(
                new Particle(
                    this.x,
                    this.y,
                    "#ffffff",
                    angle,
                    random(1, 4),
                    "star"
                )
            );
        }
    }
}


/* =========================================================
   EXPLOSION INITIALE
   ========================================================= */

function magicalExplosion() {

    const centerX =
        canvas.width / 2;

    const centerY =
        canvas.height / 2;


    /* Grande explosion */

    for (let i = 0; i < 180; i++) {

        const angle =
            Math.random() * Math.PI * 2;

        const speed =
            random(2, 10);

        const colors = [
            "#ffd700",
            "#ff2a8d",
            "#ff79bd",
            "#ffffff"
        ];

        const color =
            colors[
                Math.floor(
                    Math.random() * colors.length
                )
            ];

        particles.push(
            new Particle(
                centerX,
                centerY,
                color,
                angle,
                speed,
                "spark"
            )
        );
    }


    /* Coeurs */

    for (let i = 0; i < 25; i++) {

        const angle =
            Math.random() * Math.PI * 2;

        particles.push(
            new Particle(
                centerX,
                centerY,
                "#ff2a8d",
                angle,
                random(2, 5),
                "heart"
            )
        );
    }


    /* Étoiles */

    for (let i = 0; i < 40; i++) {

        const angle =
            Math.random() * Math.PI * 2;

        particles.push(
            new Particle(
                centerX,
                centerY,
                "#ffd700",
                angle,
                random(2, 7),
                "star"
            )
        );
    }
}


/* =========================================================
   ÉTOILES QUI TOMBENT
   ========================================================= */

function spawnGlitter() {

    if (Math.random() > 0.35) return;

    const x =
        random(0, canvas.width);

    const y = -10;

    const colors = [
        "#ffd700",
        "#ffeaa7",
        "#ffffff",
        "#ff79bd"
    ];

    const color =
        colors[
            Math.floor(
                Math.random() * colors.length
            )
        ];

    particles.push(
        new Particle(
            x,
            y,
            color,
            Math.PI / 2,
            random(0.5, 1.5),
            "star"
        )
    );
}


/* =========================================================
   COEURS QUI MONTENT
   ========================================================= */

function spawnFloatingHeart() {

    if (Math.random() > 0.035) return;

    const x =
        random(
            canvas.width * 0.15,
            canvas.width * 0.85
        );

    const y =
        canvas.height + 20;

    const particle =
        new Particle(
            x,
            y,
            Math.random() > 0.5
                ? "#ff2a8d"
                : "#ff79bd",
            -Math.PI / 2 +
                random(-0.4, 0.4),
            random(0.8, 2),
            "heart"
        );

    particle.gravity = -0.02;

    particles.push(particle);
}


/* =========================================================
   BOUCLE PRINCIPALE
   ========================================================= */

function loop() {

    if (!isRunning) return;


    /*
       Fond semi-transparent :
       cela crée les traînées lumineuses.
    */

    ctx.fillStyle =
        "rgba(3, 0, 5, 0.18)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    /* Étoiles */

    spawnGlitter();


    /* Coeurs */

    spawnFloatingHeart();


    /* Nouveaux feux d'artifice */

    if (
        Math.random() < 0.035 &&
        fireworks.length < 5
    ) {

        fireworks.push(
            new Firework()
        );
    }


    /* Feux d'artifice */

    for (
        let i = fireworks.length - 1;
        i >= 0;
        i--
    ) {

        fireworks[i].update();

        fireworks[i].draw();

        if (fireworks[i].exploded) {

            fireworks.splice(i, 1);
        }
    }


    /* Particules */

    for (
        let i = particles.length - 1;
        i >= 0;
        i--
    ) {

        particles[i].update();

        particles[i].draw();

        if (
            particles[i].alpha <= 0 ||
            particles[i].y > canvas.height + 100
        ) {

            particles.splice(i, 1);
        }
    }


    animationFrameId =
        requestAnimationFrame(loop);
}


/* =========================================================
   OUVERTURE DU CADEAU
   ========================================================= */

openBtn.addEventListener(
    "click",
    () => {

        if (isRunning) return;


        /* Cacher la carte */

        mainCard.style.opacity = "0";

        mainCard.style.transform =
            "scale(0.92)";


        setTimeout(() => {

            mainCard.style.display = "none";

            dreamShow.style.display = "block";

            /*
               Force le navigateur à appliquer
               la transition d'opacité.
            */

            requestAnimationFrame(() => {

                dreamShow.classList.add("active");

            });


            resizeCanvas();


            /* Musique */

            if (bgMusic) {

                bgMusic.volume = 0.35;

                bgMusic.currentTime = 0;

                bgMusic.play().catch(
                    error => {
                        console.log(
                            "Lecture audio bloquée :",
                            error
                        );
                    }
                );
            }


            /* Activer animation */

            isRunning = true;


            /* Explosion centrale */

            setTimeout(
                magicalExplosion,
                450
            );


            /* Premier feu d'artifice */

            setTimeout(() => {

                fireworks.push(
                    new Firework(
                        canvas.width * 0.25,
                        canvas.height * 0.30
                    )
                );

            }, 800);


            setTimeout(() => {

                fireworks.push(
                    new Firework(
                        canvas.width * 0.75,
                        canvas.height * 0.25
                    )
                );

            }, 1300);


            /* Démarrer boucle */

            loop();

        }, 700);
    }
);


/* =========================================================
   RETOUR À LA CARTE
   ========================================================= */

function stopDreamShow() {

    isRunning = false;

    cancelAnimationFrame(
        animationFrameId
    );


    /* Nettoyage */

    particles = [];

    fireworks = [];


    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    /* Arrêter musique */

    if (bgMusic) {

        bgMusic.pause();

        bgMusic.currentTime = 0;
    }


    /* Cacher spectacle */

    dreamShow.classList.remove(
        "active"
    );


    setTimeout(() => {

        dreamShow.style.display = "none";

        mainCard.style.display = "block";

        requestAnimationFrame(() => {

            mainCard.style.opacity = "1";

            mainCard.style.transform =
                "scale(1)";
        });

    }, 1000);
}


/* =========================================================
   SOURIS — TRAÎNÉE MAGIQUE
   ========================================================= */

document.addEventListener(
    "mousemove",
    event => {

        if (!isRunning) return;

        if (Math.random() > 0.78) return;

        particles.push(
            new Particle(
                event.clientX,
                event.clientY,
                Math.random() > 0.5
                    ? "#ffd700"
                    : "#ff79bd",
                random(0, Math.PI * 2),
                random(0.2, 0.8),
                "star"
            )
        );
    }
);


/* =========================================================
   TACTILE — TRAÎNÉE MAGIQUE MOBILE
   ========================================================= */

document.addEventListener(
    "touchmove",
    event => {

        if (!isRunning) return;

        const touch =
            event.touches[0];

        if (!touch) return;

        if (Math.random() > 0.7) return;

        particles.push(
            new Particle(
                touch.clientX,
                touch.clientY,
                "#ffd700",
                random(0, Math.PI * 2),
                random(0.2, 0.8),
                "star"
            )
        );
    },
    {
        passive: true
    }
);


/* =========================================================
   NETTOYAGE
   ========================================================= */

window.addEventListener(
    "beforeunload",
    () => {

        cancelAnimationFrame(
            animationFrameId
        );

        if (bgMusic) {
            bgMusic.pause();
        }
    }
);