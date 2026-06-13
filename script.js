// --- Global Initialization & Setup ---
document.addEventListener("DOMContentLoaded", () => {
    initLoader();
    initCustomCursor();
    initStarfieldCanvas();
    initScrollInteractions();
    initConstellationSection();
    initAudioEngine();
});

// --- 1. Custom Smooth Interactive Cursor ---
function initCustomCursor() {
    const cursor = document.querySelector(".custom-cursor");
    const cursorDot = document.querySelector(".custom-cursor-dot");
    
    // Hide native cursor context safety rule checks
    if(window.innerWidth > 768) {
        document.addEventListener("mousemove", (e) => {
            // Instantly snap the dot engine
            cursorDot.style.left = `${e.clientX}px`;
            cursorDot.style.top = `${e.clientY}px`;
            
            // Lag trailing border ring gracefully via transition animation hook
            cursor.animate({
                left: `${e.clientX}px`,
                top: `${e.clientY}px`
            }, { duration: 400, fill: "forwards" });
        });

        // Interactive scales on hover
        const clickables = document.querySelectorAll("button, .star-node");
        clickables.forEach(node => {
            node.addEventListener("mouseenter", () => cursor.style.transform = "translate(-50%, -50%) scale(1.5)");
            node.addEventListener("mouseleave", () => cursor.style.transform = "translate(-50%, -50%) scale(1)");
        });
    }
}

// --- 2. HTML5 Canvas Starfield Simulation (Parallax, Twinkle, Meteors) ---
function initStarfieldCanvas() {
    const canvas = document.getElementById("sky-canvas");
    const ctx = canvas.getContext("2d");
    
    let stars = [];
    let shootingStars = [];
    const maxStars = window.innerWidth < 768 ? 400 : 1200; // Performance tuning by scaling count to hardware profile

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Dynamic Template Blueprint Constructor Functions
    class Star {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5;
            this.baseAlpha = Math.random() * 0.6 + 0.2;
            this.alpha = this.baseAlpha;
            this.twinkleSpeed = Math.random() * 0.02 + 0.005;
            this.factor = 1;
            // Parallax tracking velocity weights
            this.parallaxFactor = this.size * 0.08; 
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        update(scrollY) {
            // Twinkle modification math
            this.alpha += this.twinkleSpeed * this.factor;
            if (this.alpha > 1 || this.alpha < 0.1) {
                this.factor *= -1;
            }
            
            // Parallax vertical translation matrix application based on document position
            this.y += (scrollY * this.parallaxFactor - this.y) * 0.1; 
            
            // Boundary validation safety loop
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }
    }

    class ShootingStar {
        constructor(isShower = false) {
            this.reset(isShower);
        }

        reset(isShower = false) {
            this.x = Math.random() * canvas.width;
            this.y = isShower ? 0 : Math.random() * (canvas.height * 0.4);
            this.length = Math.random() * 80 + 40;
            this.speed = Math.random() * 12 + (isShower ? 18 : 6); // Faster on showers
            this.angle = Math.PI / 4; // Constant diagonal 45-degree tracking path
            this.opacity = 1;
            this.fadeSpeed = Math.random() * 0.02 + 0.01;
        }

        draw() {
            ctx.strokeStyle = `rgba(138, 180, 248, ${this.opacity})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - Math.cos(this.angle) * this.length, this.y + Math.sin(this.angle) * this.length);
            ctx.stroke();
        }

        update() {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
            this.opacity -= this.fadeSpeed;
        }
    }

    // Instantiation loops
    for (let i = 0; i < maxStars; i++) {
        stars.push(new Star());
    }

    // Intermittent loop handling isolated natural shooting stars (1 every 15s avg)
    setInterval(() => {
        if (shootingStars.length < 3) {
            shootingStars.push(new ShootingStar(false));
        }
    }, 15000);

    let activeScrollY = 0;
    window.addEventListener("scroll", () => {
        activeScrollY = window.scrollY;
    });

    // Check if user is scrolled to Section 4 to increase meteor velocity frequency
    function triggerMeteorShowerLogic() {
        const sect4 = document.getElementById("section4");
        const bounds = sect4.getBoundingClientRect();
        if (bounds.top < window.innerHeight && bounds.bottom > 0) {
            if (Math.random() < 0.06) { // Boosted density curve injection metrics
                shootingStars.push(new ShootingStar(true));
            }
        }
    }

    // Infinite Engine Loop Render Loop
    function animateSky() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        triggerMeteorShowerLogic();

        stars.forEach(star => {
            star.update(activeScrollY);
            star.draw();
        });

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            shootingStars[i].update();
            if (shootingStars[i].opacity <= 0 || shootingStars[i].x > canvas.width || shootingStars[i].y > canvas.height) {
                shootingStars.splice(i, 1);
            } else {
                shootingStars[i].draw();
            }
        }

        requestAnimationFrame(animateSky);
    }
    requestAnimationFrame(animateSky);
}

// --- 3. Scroll Engine (IntersectionObserver, Progress tracker, Moon Parallax) ---
function initScrollInteractions() {
    const sections = document.querySelectorAll(".fade-in-section");
    const progressIndicator = document.querySelector(".scroll-progress");
    const moon = document.querySelector(".moon");

    // Section Visibility Monitor
    const observerOptions = { threshold: 0.15 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, observerOptions);

    sections.forEach(sec => observer.observe(sec));

    // Continuous Frame Scroll Listener Engine Matrix
    window.addEventListener("scroll", () => {
        // Document calculation percentage maps
        const totalScrollable = document.documentElement.scrollHeight - window.innerHeight;
        const currentProgress = (window.scrollY / totalScrollable) * 100;
        progressIndicator.style.width = `${currentProgress}%`;

        // Section 2 Moon parallax calculation
        const moonSection = document.getElementById("section2");
        const moonBounds = moonSection.getBoundingClientRect();
        if (moonBounds.top < window.innerHeight && moonBounds.bottom > 0) {
            // Map the displacement profile directly into styling adjustments safely
            const shiftY = (window.innerHeight - moonBounds.top) * 0.15;
            moon.style.transform = `translateY(${-shiftY}px)`;
        }
    });
}

// --- 4. Constellation Line Generator & Interactive Node Display Box ---
function initConstellationSection() {
    const svg = document.querySelector(".constellation-svg");
    const stars = document.querySelectorAll(".star-node");
    const displayBox = document.getElementById("memory-text");

    // Dynamic Connection Drawer mapping
    function drawConstellationLines() {
        svg.innerHTML = ""; // Flush DOM tree cache layer safely
        
        // Loop structural array linking indices sequencially from node 0 to N-1
        for (let i = 0; i < stars.length - 1; i++) {
            const startNode = stars[i];
            const endNode = stars[i+1];

            const x1 = startNode.style.left;
            const y1 = startNode.style.top;
            const x2 = endNode.style.left;
            const y2 = endNode.style.top;

            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", x1);
            line.setAttribute("y1", y1);
            line.setAttribute("x2", x2);
            line.setAttribute("y2", y2);
            
            svg.appendChild(line);
        }
    }
    
    drawConstellationLines();
    window.addEventListener("resize", drawConstellationLines);

    // Interactive event hooks setup
    stars.forEach(star => {
        function activateStar() {
            stars.forEach(s => s.classList.remove("active"));
            star.classList.add("active");
            
            const message = star.getAttribute("data-memory");
            displayBox.style.opacity = 0;
            setTimeout(() => {
                displayBox.textContent = message;
                displayBox.style.opacity = 1;
            }, 250);
        }

        // Handle both desktop and mobile structural standard triggers smoothly
        star.addEventListener("mouseenter", activateStar);
        star.addEventListener("touchstart", (e) => {
            e.preventDefault(); // Halt emulation collision traps completely
            activateStar();
        });
    });
}

// --- 5. Global Loader Sequencer ---
function initLoader() {
    const loader = document.getElementById("loader");
    window.addEventListener("load", () => {
        setTimeout(() => {
            loader.style.opacity = "0";
            loader.style.visibility = "hidden";
        }, 1200); // Buffer delay setting up the atmosphere before user landing
    });
}

// --- 6. Navigation Control Helper Anchor Router ---
function scrollToSection(selector) {
    const element = document.querySelector(selector);
    if(element) {
        element.scrollIntoView({ behavior: "smooth" });
    }
}

// --- 7. Ambient Audio Manager Engine ---
function initAudioEngine() {
    const toggleBtn = document.querySelector(".audio-toggle");
    const audioText = document.querySelector(".audio-text");
    const musicTrack = document.getElementById("bg-music");
    let isPlaying = false;

    toggleBtn.addEventListener("click", () => {
        if (!isPlaying) {
            musicTrack.play().then(() => {
                audioText.textContent = "Mute Space";
                isPlaying = true;
            }).catch(err => console.log("Audio interaction protocol restricted by browser policies.", err));
        } else {
            musicTrack.pause();
            audioText.textContent = "Play Music";
            isPlaying = false;
        }
    });
}