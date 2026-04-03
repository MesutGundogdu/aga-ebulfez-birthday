/* ============================================
   BIRTHDAY WEBSITE - Ağa Ebulfez
   JavaScript - Animations & Interactions
   ============================================ */

// ===== LOADER =====
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.classList.add('hidden');
        initHeroParticles();
        initScrollAnimations();
        startTypewriter();
        initCountdown();
        initFinalParticles();
    }, 3200);
});

// ===== AUDIO =====
const AudioManager = {
    ctx: null,
    playing: false,
    nodes: {},

    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.startMelody();
        this.playing = true;
        document.getElementById('musicToggle').classList.remove('paused');
    },

    startMelody() {
        if (!this.ctx) return;
        this.playChord();
    },

    playChord() {
        if (!this.ctx || !this.playing) return;

        const now = this.ctx.currentTime;
        // Dreamy ambient pad
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        const chordProgressions = [
            [261.63, 329.63, 392.00, 523.25], // C major
            [293.66, 369.99, 440.00, 587.33], // D minor-ish
            [246.94, 311.13, 392.00, 493.88], // B-G
            [261.63, 311.13, 392.00, 523.25], // C with Eb
        ];

        const chordIndex = Math.floor(Math.random() * chordProgressions.length);
        const chord = chordProgressions[chordIndex];

        chord.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, now);
            filter.Q.setValueAtTime(1, now);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.03, now + 1);
            gain.gain.linearRampToValueAtTime(0.02, now + 3);
            gain.gain.linearRampToValueAtTime(0, now + 5);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + i * 0.15);
            osc.stop(now + 5);
        });

        // Gentle melody note
        const melodyNotes = [523.25, 587.33, 659.25, 783.99, 659.25, 523.25];
        const note = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];

        const melOsc = this.ctx.createOscillator();
        const melGain = this.ctx.createGain();

        melOsc.type = 'triangle';
        melOsc.frequency.setValueAtTime(note, now + 1);

        melGain.gain.setValueAtTime(0, now + 1);
        melGain.gain.linearRampToValueAtTime(0.04, now + 1.5);
        melGain.gain.linearRampToValueAtTime(0, now + 3.5);

        melOsc.connect(melGain);
        melGain.connect(this.ctx.destination);

        melOsc.start(now + 1);
        melOsc.stop(now + 3.5);

        // Schedule next chord
        setTimeout(() => {
            if (this.playing) this.playChord();
        }, 4500);
    },

    toggle() {
        const btn = document.getElementById('musicToggle');
        if (!this.ctx) {
            this.init();
            return;
        }

        if (this.playing) {
            this.playing = false;
            this.ctx.suspend();
            btn.classList.add('paused');
        } else {
            this.playing = true;
            this.ctx.resume();
            this.playChord();
            btn.classList.remove('paused');
        }
    }
};

// Music toggle
document.getElementById('musicToggle').classList.add('paused');
document.getElementById('musicToggle').addEventListener('click', () => AudioManager.toggle());

// Try autoplay on first interaction
let musicStarted = false;
document.addEventListener('click', () => {
    if (!musicStarted) {
        AudioManager.init();
        musicStarted = true;
    }
}, { once: true });

// ===== HERO PARTICLES (Canvas) =====
function initHeroParticles() {
    const canvas = document.getElementById('heroCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resize() {
        const section = canvas.parentElement;
        w = canvas.width = section.offsetWidth;
        h = canvas.height = section.offsetHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * w;
            this.y = Math.random() * h;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.color = ['#A855F7', '#F5C542', '#FF6B9D', '#FFD700'][Math.floor(Math.random() * 4)];
            this.pulse = Math.random() * Math.PI * 2;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.pulse += 0.02;
            this.opacity = 0.2 + Math.sin(this.pulse) * 0.3;
            if (this.x < 0 || this.x > w || this.y < 0 || this.y > h) this.reset();
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < 60; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();
}

// ===== TYPEWRITER EFFECT =====
function startTypewriter() {
    const el = document.getElementById('typewriterText');
    const message = "Senin gibi özel bir insanın doğduğu bu gün, bizim için çok değerli… Her anın mutlulukla dolsun Ağa Ebulfez! Hayat sana en güzel sürprizlerini sunsun.";
    let i = 0;

    // Only start when section is in view
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && i === 0) {
                type();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(document.getElementById('message'));

    function type() {
        if (i < message.length) {
            el.innerHTML = message.substring(0, i + 1) + '<span class="cursor"></span>';
            i++;
            setTimeout(type, 40 + Math.random() * 30);
        } else {
            el.innerHTML = message;
        }
    }
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Section headers
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header, {
            scrollTrigger: {
                trigger: header,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 50,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });
    });

    // Glass cards
    gsap.utils.toArray('.glass-card').forEach(card => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            y: 60,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });
    });

    // Gallery items
    gsap.utils.toArray('.gallery-item').forEach((item, i) => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            y: 40,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out'
        });
    });

    // Final section
    gsap.from('.final-content', {
        scrollTrigger: {
            trigger: '.final-section',
            start: 'top 60%',
            toggleActions: 'play none none none'
        },
        scale: 0.8,
        opacity: 0,
        duration: 1.5,
        ease: 'elastic.out(1, 0.5)'
    });

    // Countdown items
    gsap.utils.toArray('.countdown-item').forEach((item, i) => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.6,
            delay: i * 0.15,
            ease: 'power3.out'
        });
    });
}

// ===== GALLERY LIGHTBOX =====
const lightbox = document.getElementById('lightbox');
const lightboxCaption = document.querySelector('.lightbox-caption');

document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
        const caption = item.getAttribute('data-caption');
        lightboxCaption.textContent = caption;
        lightbox.classList.add('active');
    });
});

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.classList.remove('active');
    }
});

document.querySelector('.lightbox-close').addEventListener('click', () => {
    lightbox.classList.remove('active');
});

// ===== SURPRISE BUTTON =====
document.getElementById('surpriseBtn').addEventListener('click', function () {
    const reveal = document.getElementById('surpriseReveal');
    reveal.classList.remove('hidden');
    setTimeout(() => reveal.classList.add('show'), 10);

    // Hide button
    this.style.display = 'none';

    // Trigger confetti
    launchConfetti();

    // Trigger fireworks
    launchFireworks();
});

// ===== BIRTHDAY BUTTON =====
document.getElementById('birthdayBtn').addEventListener('click', () => {
    launchConfetti();

    // Fun shake animation
    const btn = document.getElementById('birthdayBtn');
    btn.style.animation = 'none';
    btn.offsetHeight; // Trigger reflow
    gsap.to(btn, {
        scale: 1.2,
        duration: 0.2,
        yoyo: true,
        repeat: 3,
        ease: 'power2.inOut'
    });
});

// ===== CONFETTI ENGINE =====
function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confetti = [];
    const colors = ['#A855F7', '#F5C542', '#FF6B9D', '#FFD700', '#7B2FBE', '#FFC2D1', '#FF4500', '#00FF88'];

    for (let i = 0; i < 200; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 6 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: Math.random() * 4 + 2,
            spin: Math.random() * 0.2 - 0.1,
            angle: Math.random() * Math.PI * 2,
            drift: Math.random() * 2 - 1,
            opacity: 1
        });
    }

    let frame = 0;
    const maxFrames = 300;

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        frame++;

        if (frame > maxFrames * 0.6) {
            confetti.forEach(c => c.opacity = Math.max(0, c.opacity - 0.01));
        }

        let allGone = true;
        confetti.forEach(c => {
            if (c.opacity <= 0) return;
            allGone = false;
            c.y += c.speed;
            c.x += c.drift + Math.sin(c.angle) * 0.5;
            c.angle += c.spin;

            ctx.save();
            ctx.globalAlpha = c.opacity;
            ctx.translate(c.x, c.y);
            ctx.rotate(c.angle);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            ctx.restore();
        });

        if (!allGone && frame < maxFrames) {
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    animate();
}

// ===== FIREWORKS =====
function launchFireworks() {
    const container = document.getElementById('fireworksCanvas');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const sparks = [];
    const colors = ['#A855F7', '#F5C542', '#FF6B9D', '#FFD700', '#00FF88'];

    function burst(x, y) {
        const count = 40;
        const color = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Math.random() * 3 + 1;
            sparks.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                color,
                size: Math.random() * 3 + 1
            });
        }
    }

    // Launch several bursts
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            burst(
                Math.random() * canvas.width * 0.6 + canvas.width * 0.2,
                Math.random() * canvas.height * 0.4 + canvas.height * 0.1
            );
        }, i * 400);
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let alive = false;
        sparks.forEach(s => {
            if (s.life <= 0) return;
            alive = true;
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.03; // gravity
            s.life -= 0.015;

            ctx.save();
            ctx.globalAlpha = s.life;
            ctx.fillStyle = s.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        if (alive) {
            requestAnimationFrame(animate);
        } else {
            container.removeChild(canvas);
        }
    }
    animate();
}

// ===== COUNTDOWN =====
function initCountdown() {
    // Set birthday - you can change this date
    const today = new Date();
    let birthday = new Date(today.getFullYear(), 3, 3); // April 3 (month is 0-indexed)

    // If birthday has passed this year, set to next year
    if (today > birthday) {
        birthday = new Date(today.getFullYear() + 1, 3, 3);
    }

    function updateCountdown() {
        const now = new Date();
        const diff = birthday - now;

        if (diff <= 0) {
            document.getElementById('countDays').textContent = '00';
            document.getElementById('countHours').textContent = '00';
            document.getElementById('countMinutes').textContent = '00';
            document.getElementById('countSeconds').textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('countDays').textContent = String(days).padStart(2, '0');
        document.getElementById('countHours').textContent = String(hours).padStart(2, '0');
        document.getElementById('countMinutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('countSeconds').textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// ===== FINAL SECTION PARTICLES =====
function initFinalParticles() {
    const canvas = document.getElementById('finalCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resize() {
        const section = canvas.parentElement;
        w = canvas.width = section.offsetWidth;
        h = canvas.height = section.offsetHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    class HeartParticle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * w;
            this.y = h + 20;
            this.size = Math.random() * 12 + 6;
            this.speed = Math.random() * 1 + 0.5;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.drift = (Math.random() - 0.5) * 0.5;
            this.color = ['#FF6B9D', '#FFC2D1', '#A855F7', '#F5C542'][Math.floor(Math.random() * 4)];
        }
        update() {
            this.y -= this.speed;
            this.x += this.drift + Math.sin(this.y * 0.01) * 0.3;
            if (this.y < -20) this.reset();
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.font = `${this.size}px serif`;
            ctx.fillText('❤', this.x, this.y);
            ctx.restore();
        }
    }

    for (let i = 0; i < 20; i++) {
        const p = new HeartParticle();
        p.y = Math.random() * h; // Spread initially
        particles.push(p);
    }

    function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }

    // Only animate when visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) animate();
        });
    }, { threshold: 0.1 });

    observer.observe(document.getElementById('final'));
}

// ===== SMOOTH SCROLL FOR NAV LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== PARALLAX ON SCROLL =====
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;

    // Parallax balloons
    document.querySelectorAll('.balloon').forEach((b, i) => {
        const speed = 0.1 + (i * 0.03);
        b.style.transform = `translateY(${-scrolled * speed}px) rotate(${Math.sin(scrolled * 0.01 + i) * 5}deg)`;
    });
});

// ===== LOADER PARTICLES =====
(function createLoaderParticles() {
    const container = document.getElementById('loaderParticles');
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: ${['#A855F7', '#F5C542', '#FF6B9D'][Math.floor(Math.random() * 3)]};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            opacity: ${Math.random() * 0.5};
            animation: float ${Math.random() * 4 + 3}s ease-in-out infinite;
            animation-delay: ${Math.random() * 2}s;
        `;
        container.appendChild(particle);
    }
})();

// ===== MESSAGE SECTION PARTICLES =====
(function createMessageParticles() {
    const container = document.getElementById('messageParticles');
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        const size = Math.random() * 6 + 2;
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${['rgba(168,85,247,0.3)', 'rgba(245,197,66,0.3)', 'rgba(255,107,157,0.3)'][Math.floor(Math.random() * 3)]};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${Math.random() * 5 + 4}s ease-in-out infinite;
            animation-delay: ${Math.random() * 3}s;
            filter: blur(1px);
        `;
        container.appendChild(particle);
    }
})();
