/* ============================================================
   HAUNTEDSPACE — JavaScript
   Particle System, Glitch FX, 3D Tilt, Sound, Carousel
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ============================================================
    // 1. GHOSTLY PARTICLE SYSTEM (Canvas)
    // ============================================================
    const canvas = document.getElementById('ghostCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrame;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class GhostParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + Math.random() * 100; // Start below viewport
            this.size = Math.random() * 3 + 1;
            this.speedY = -(Math.random() * 0.8 + 0.2); // Float upward (antigravity!)
            this.speedX = (Math.random() - 0.5) * 0.4;  // Gentle drift
            this.opacity = 0;
            this.maxOpacity = Math.random() * 0.4 + 0.1;
            this.fadeRate = Math.random() * 0.005 + 0.002;
            this.phase = 'in'; // in, hold, out
            this.holdTime = Math.random() * 120 + 60;
            this.holdCounter = 0;
            this.wobbleOffset = Math.random() * Math.PI * 2;
            this.wobbleSpeed = Math.random() * 0.02 + 0.01;
            this.wobbleAmp = Math.random() * 20 + 10;
            // Color: mix of purple, red, and white ghosts
            const colorRoll = Math.random();
            if (colorRoll < 0.4) {
                this.color = `rgba(168, 85, 247,`; // purple
            } else if (colorRoll < 0.7) {
                this.color = `rgba(192, 57, 43,`; // red
            } else {
                this.color = `rgba(200, 200, 220,`; // white-ish
            }
        }

        update() {
            this.x += this.speedX + Math.sin(this.wobbleOffset) * 0.3;
            this.y += this.speedY;
            this.wobbleOffset += this.wobbleSpeed;

            // Fade logic
            if (this.phase === 'in') {
                this.opacity += this.fadeRate;
                if (this.opacity >= this.maxOpacity) {
                    this.opacity = this.maxOpacity;
                    this.phase = 'hold';
                }
            } else if (this.phase === 'hold') {
                this.holdCounter++;
                if (this.holdCounter >= this.holdTime) {
                    this.phase = 'out';
                }
            } else if (this.phase === 'out') {
                this.opacity -= this.fadeRate;
                if (this.opacity <= 0) {
                    this.reset();
                }
            }

            // Reset if off-screen
            if (this.y < -20) this.reset();
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color + this.opacity + ')';
            ctx.fill();

            // Glow effect
            if (this.size > 2) {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
                ctx.fillStyle = this.color + (this.opacity * 0.15) + ')';
                ctx.fill();
            }
        }
    }

    // Initialize particles
    const PARTICLE_COUNT = Math.min(80, Math.floor(window.innerWidth / 15));
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = new GhostParticle();
        p.y = Math.random() * canvas.height; // Distribute initially
        particles.push(p);
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        animFrame = requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ============================================================
    // 2. NAVBAR SCROLL EFFECT
    // ============================================================
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = scrollY;
    }, { passive: true });

    // ============================================================
    // 3. MOBILE MENU
    // ============================================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navLinks.classList.toggle('open');
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuBtn.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

    // ============================================================
    // 4. SMOOTH SCROLLING
    // ============================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('.section, .hero');
    const navLinkEls = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 200;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        navLinkEls.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });

    // ============================================================
    // 5. INTERSECTION OBSERVER — Reveal on Scroll
    // ============================================================
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ============================================================
    // 6. GLITCH EFFECT — Random bursts on glitch-text elements
    // ============================================================
    const glitchElements = document.querySelectorAll('.glitch-text, .glitch-mini');

    function triggerGlitch() {
        // Pick a random glitch element
        const el = glitchElements[Math.floor(Math.random() * glitchElements.length)];
        if (!el) return;

        el.classList.add('glitching');
        setTimeout(() => {
            el.classList.remove('glitching');
        }, 300);
    }

    // Random glitch bursts
    function scheduleGlitch() {
        const delay = Math.random() * 4000 + 2000; // 2-6 seconds
        setTimeout(() => {
            triggerGlitch();
            scheduleGlitch();
        }, delay);
    }
    scheduleGlitch();

    // ============================================================
    // 7. 3D TILT EFFECT ON MOVIE CARDS
    // ============================================================
    const tiltCards = document.querySelectorAll('[data-tilt]');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
            card.style.transition = 'transform 0.5s ease';
            setTimeout(() => {
                card.style.transition = '';
            }, 500);
        });
    });

    // Mini tilt for pick cards
    const tiltMiniCards = document.querySelectorAll('[data-tilt-mini]');

    tiltMiniCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;

            card.querySelector('.pick-poster').style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            const poster = card.querySelector('.pick-poster');
            poster.style.transition = 'transform 0.4s ease';
            poster.style.transform = 'rotateX(0) rotateY(0)';
            setTimeout(() => { poster.style.transition = ''; }, 400);
        });
    });

    // ============================================================
    // 8. SOUND EFFECTS (Web Audio API)
    // ============================================================
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        return audioCtx;
    }

    // Generate eerie tones programmatically
    function playEerieSound(type = 'whisper') {
        try {
            const ctx = getAudioContext();
            if (ctx.state === 'suspended') ctx.resume();

            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            // Configure based on sound type
            switch (type) {
                case 'whisper':
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(220, ctx.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.4);
                    filter.type = 'lowpass';
                    filter.frequency.value = 600;
                    gainNode.gain.setValueAtTime(0.06, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
                    break;

                case 'creak':
                    oscillator.type = 'sawtooth';
                    oscillator.frequency.setValueAtTime(80, ctx.currentTime);
                    oscillator.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.15);
                    oscillator.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.3);
                    filter.type = 'bandpass';
                    filter.frequency.value = 400;
                    filter.Q.value = 5;
                    gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
                    break;

                case 'static':
                    // White noise burst
                    const bufferSize = ctx.sampleRate * 0.3;
                    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                    const data = noiseBuffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (Math.random() * 2 - 1) * 0.3;
                    }
                    const noiseSource = ctx.createBufferSource();
                    noiseSource.buffer = noiseBuffer;
                    const noiseGain = ctx.createGain();
                    noiseGain.gain.setValueAtTime(0.04, ctx.currentTime);
                    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
                    const noiseFilter = ctx.createBiquadFilter();
                    noiseFilter.type = 'bandpass';
                    noiseFilter.frequency.value = 2000;
                    noiseSource.connect(noiseFilter);
                    noiseFilter.connect(noiseGain);
                    noiseGain.connect(ctx.destination);
                    noiseSource.start();
                    return;

                default:
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(180, ctx.currentTime);
                    gainNode.gain.setValueAtTime(0.04, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            }

            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(ctx.destination);
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.6);
        } catch (err) {
            // Silently fail if audio not available
        }
    }

    // Attach sound to movie cards
    const soundCards = document.querySelectorAll('[data-sound]');
    soundCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const soundType = card.getAttribute('data-sound');
            playEerieSound(soundType);
        });
    });

    // ============================================================
    // 9. CAROUSEL CONTROLS
    // ============================================================
    const carouselTrack = document.getElementById('carouselTrack');
    const carouselLeft = document.getElementById('carouselLeft');
    const carouselRight = document.getElementById('carouselRight');
    const scrollAmount = 220;

    if (carouselLeft && carouselRight && carouselTrack) {
        carouselLeft.addEventListener('click', () => {
            carouselTrack.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });

        carouselRight.addEventListener('click', () => {
            carouselTrack.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });
    }

    // ============================================================
    // 10. COUNTER ANIMATION (About Section Stats)
    // ============================================================
    const statNums = document.querySelectorAll('.stat-num');
    let countersAnimated = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersAnimated) {
                countersAnimated = true;
                statNums.forEach(num => {
                    const target = parseInt(num.getAttribute('data-count'));
                    const duration = 2000;
                    const startTime = performance.now();

                    function updateCounter(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        // Ease out cubic
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const current = Math.floor(eased * target);
                        num.textContent = current;

                        if (progress < 1) {
                            requestAnimationFrame(updateCounter);
                        } else {
                            num.textContent = target;
                        }
                    }
                    requestAnimationFrame(updateCounter);
                });
            }
        });
    }, { threshold: 0.5 });

    const aboutStats = document.querySelector('.about-stats');
    if (aboutStats) counterObserver.observe(aboutStats);

    // ============================================================
    // 11. CTA BUTTON INTERACTION
    // ============================================================
    const ctaBtn = document.getElementById('ctaBtn');
    if (ctaBtn) {
        ctaBtn.addEventListener('click', () => {
            playEerieSound('whisper');
            // Brief visual flash
            document.body.style.transition = 'background 0.1s';
            document.body.style.background = '#1a0505';
            setTimeout(() => {
                document.body.style.background = '';
                setTimeout(() => {
                    document.body.style.transition = '';
                }, 300);
            }, 100);
        });
    }

    // ============================================================
    // 12. WATCH BUTTON CLICK EFFECTS
    // ============================================================
    document.querySelectorAll('.watch-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            playEerieSound('static');

            // Ripple effect
            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute; border-radius: 50%;
                background: rgba(192,57,43,0.4);
                width: 100px; height: 100px;
                left: ${e.offsetX - 50}px; top: ${e.offsetY - 50}px;
                transform: scale(0); animation: rippleAnim 0.6s ease forwards;
                pointer-events: none;
            `;
            btn.style.position = 'relative';
            btn.style.overflow = 'hidden';
            btn.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Inject ripple animation
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes rippleAnim {
            to { transform: scale(4); opacity: 0; }
        }
    `;
    document.head.appendChild(rippleStyle);

    // ============================================================
    // 13. PARALLAX MOUSE EFFECT ON HERO
    // ============================================================
    const heroContent = document.querySelector('.hero-content');
    const floatingIcons = document.querySelectorAll('.float-icon');

    document.addEventListener('mousemove', (e) => {
        const xRatio = (e.clientX / window.innerWidth - 0.5) * 2;
        const yRatio = (e.clientY / window.innerHeight - 0.5) * 2;

        floatingIcons.forEach((icon, i) => {
            const depth = (i + 1) * 5;
            icon.style.transform = `translate(${xRatio * depth}px, ${yRatio * depth}px)`;
        });
    });

    // ============================================================
    // 14. DYNAMIC GHOST TRAIL ON CURSOR
    // ============================================================
    let trailTimeout;
    document.addEventListener('mousemove', (e) => {
        if (trailTimeout) return;
        trailTimeout = setTimeout(() => { trailTimeout = null; }, 60);

        const trail = document.createElement('div');
        trail.style.cssText = `
            position: fixed;
            left: ${e.clientX}px;
            top: ${e.clientY}px;
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: rgba(168, 85, 247, 0.3);
            pointer-events: none;
            z-index: 9999;
            transition: all 1s ease;
            box-shadow: 0 0 8px rgba(168, 85, 247, 0.2);
        `;
        document.body.appendChild(trail);

        requestAnimationFrame(() => {
            trail.style.opacity = '0';
            trail.style.transform = `translateY(-30px) scale(0)`;
        });

        setTimeout(() => trail.remove(), 1000);
    });

    // ============================================================
    // 15. PRELOADER / ENTRANCE SEQUENCE
    // ============================================================
    // Trigger hero reveal on load
    setTimeout(() => {
        const heroReveal = document.querySelector('.hero-content.reveal');
        if (heroReveal) heroReveal.classList.add('visible');
    }, 300);

    console.log('%c 👻 HauntedSpace ', 'background: #0a0a0f; color: #c0392b; font-size: 20px; font-family: Creepster; padding: 10px 20px; border: 1px solid #c0392b;');
    console.log('%c You shouldn\'t have opened the console... ', 'color: #6c3483; font-size: 12px;');
});
