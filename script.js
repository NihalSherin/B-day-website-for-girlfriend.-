document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // --- Scroll Reset (Aggressive Mobile Fix) ---
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    // Explicitly force top on reload/close (Mobile Safari/Chrome support)
    window.addEventListener('onbeforeunload', () => window.scrollTo(0, 0));
    window.addEventListener('pagehide', () => window.scrollTo(0, 0));

    // Force scroll to top immediately and after a small delay to override browser restoration
    window.scrollTo(0, 0);
    setTimeout(() => {
        window.scrollTo(0, 0);
        document.body.scrollTop = 0; // For Safari
        document.documentElement.scrollTop = 0; // For Chrome/Firefox
    }, 20); // Small delay

    // Initial State: Locked Scroll
    document.body.style.overflow = 'hidden';
    document.body.classList.remove('unlocked');

    // --- Elements ---
    const flame = document.getElementById('flame');
    const introScene = document.getElementById('intro-scene');
    const music = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-toggle');
    const clickSound = document.getElementById('click-sound');
    let isPlaying = false;

    // --- Music Control Logic ---
    function toggleMusic(forcePlay = false) {
        if (forcePlay || !isPlaying) {
            music.play().then(() => {
                isPlaying = true;
                musicBtn.textContent = '🎵';
                musicBtn.style.opacity = '1';
            }).catch(e => {
                console.log("Autoplay prevented:", e);
                // Fallback: Wait for any interaction to start music
                const enableAudio = () => {
                    toggleMusic(true);
                    document.removeEventListener('click', enableAudio);
                    document.removeEventListener('touchstart', enableAudio);
                    document.removeEventListener('keydown', enableAudio);
                };
                document.addEventListener('click', enableAudio);
                document.addEventListener('touchstart', enableAudio); // Quicker on mobile
                document.addEventListener('keydown', enableAudio);
            });
        } else {
            music.pause();
            isPlaying = false;
            musicBtn.textContent = '🔇';
            musicBtn.style.opacity = '0.7';
        }
    }

    musicBtn.addEventListener('click', () => toggleMusic());


    // --- Ambient Butterflies (Real Images) ---
    const butterflyImages = [
        'assets/images/butterfly1.png',
        'assets/images/butterfly2.png',
        'assets/images/butterfly3.png',
        'assets/images/butterfly4.png',
        'assets/images/butterfly5.png',
        'assets/images/butterfly6.png'
    ];

    function creatButterflies() {
        const container = document.getElementById('particles-container');
        if (!container) return; // Guard clause
        for (let i = 0; i < 12; i++) {
            spawnButterfly(container);
        }
    }

    function spawnButterfly(container) {
        const b = document.createElement('div');
        b.classList.add('butterfly');

        const img = butterflyImages[Math.floor(Math.random() * butterflyImages.length)];
        b.style.backgroundImage = `url('${img}')`;

        container.appendChild(b);

        const startLeft = Math.random() > 0.5;
        const startX = startLeft ? -100 : window.innerWidth + 100;
        const endX = startLeft ? window.innerWidth + 200 : -200;
        const startY = Math.random() * window.innerHeight;

        // Varied sizes (bigger range) and rotations
        gsap.set(b, {
            x: startX,
            y: startY,
            scale: 0.2 + Math.random() * 0.8, // Range: 0.2 to 1.0
            rotation: startLeft ? 90 : -90
        });

        const duration = 10 + Math.random() * 20;

        const tl = gsap.timeline({
            onComplete: () => {
                b.remove();
                spawnButterfly(container);
            }
        });

        tl.to(b, {
            x: endX,
            duration: duration,
            ease: "none"
        }, 0);

        // Bobbing
        gsap.to(b, {
            y: startY + (Math.random() - 0.5) * 600,
            duration: 4 + Math.random() * 4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // Flapping (Real wing action simulation)
        gsap.to(b, {
            scaleX: 0.2,
            duration: 0.1 + Math.random() * 0.05,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut"
        });

        // Slight Body Wobble
        gsap.to(b, {
            rotation: startLeft ? 95 : -85,
            duration: 0.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
    }

    // Start Butterflies
    creatButterflies();


    // --- Intro Animation ---
    const introTl = gsap.timeline();
    introTl.to('.title', { duration: 1.5, opacity: 1, y: 0, ease: 'power3.out' })
        .fromTo('.cake-container',
            { y: 100, opacity: 0 },
            { duration: 1.5, y: 0, opacity: 1, ease: 'back.out(1.7)' }, "-=1")
        .to('.instruction', { duration: 1, opacity: 0.8, y: 0, repeat: -1, yoyo: true });


    // --- Interaction (Click Flame) ---
    flame.addEventListener('click', () => {
        if (document.body.classList.contains('celebration-started')) return;
        document.body.classList.add('celebration-started');

        // Play Click Sound/Magic Sound
        if (clickSound) {
            clickSound.volume = 0.5;
            clickSound.currentTime = 0;
            clickSound.play().catch(e => console.log("SFX play failed", e));
        }

        // Ensure background music plays if it hasn't started
        toggleMusic(true);

        createRosePetals();

        gsap.killTweensOf('.instruction');
        gsap.to('.instruction', { opacity: 0, duration: 0.5 });
        gsap.to(flame, { scale: 0, opacity: 0, duration: 0.5 });

        gsap.to('.cake-container', {
            scale: 1.5,
            opacity: 0,
            duration: 1,
            ease: "power2.in",
            delay: 1
        });

        gsap.to('.title', {
            y: -100,
            opacity: 0,
            duration: 1,
            delay: 1
        });

        // Show Scroll Hint briefly
        // Timeline: Wait 2s -> Fade In 1s -> Show 1s -> Fade Out 1s
        const hintTl = gsap.timeline({ delay: 2 });
        hintTl.to('.scroll-hint', { opacity: 1, duration: 1 })
            .to('.scroll-hint', { opacity: 0, duration: 1 }, "+=1");

        // Unlock scroll immediately after cake animation
        setTimeout(() => {
            document.body.classList.add('unlocked');
            document.body.style.overflow = 'auto';
            initScrollAnimations();

            // Setup scroll trigger to fade out intro
            ScrollTrigger.create({
                trigger: document.body,
                start: "top top",
                end: "+=500", // Fade out over 500px scroll
                scrub: true,
                onUpdate: (self) => {
                    gsap.to(introScene, { opacity: 1 - self.progress, duration: 0.1, overwrite: true });
                }
            });

        }, 3000); // 3s delay to match animation timing
    });


    // --- Rose Petals Effect ---
    function createRosePetals() {
        // Use document.body to ensure they are on top/visible regardless of container
        const container = document.body;
        for (let i = 0; i < 40; i++) {
            const petal = document.createElement('div');
            petal.classList.add('rose-petal');

            // Random start pos
            petal.style.left = Math.random() * 100 + '%';
            petal.style.top = -10 + 'px'; // Start slightly above
            petal.style.position = 'fixed';
            petal.style.zIndex = '999';

            petal.style.backgroundColor = Math.random() > 0.5 ? '#E91E63' : '#FF4081';
            petal.style.transform = `rotate(${Math.random() * 360}deg)`;
            container.appendChild(petal);

            gsap.to(petal, {
                y: window.innerHeight + 100,
                x: (Math.random() - 0.5) * 300,
                rotation: '+=' + (Math.random() * 360),
                duration: 3 + Math.random() * 3,
                ease: 'linear',
                delay: Math.random() * 0.5,
                onComplete: () => petal.remove()
            });
        }
    }


    // --- ScrollTrigger Gallery (Varied Animations) ---
    function initScrollAnimations() {
        const images = document.querySelectorAll('.image-wrapper');

        images.forEach((img, index) => {
            // EFFECTS: Alternating or Random
            const effects = ['slide', 'scale', 'rotate', 'flip'];
            const effect = effects[index % effects.length];

            let initialVars = { opacity: 0 };

            if (effect === 'slide') {
                const parentSection = img.closest('.gallery-section');
                const direction = parentSection && parentSection.classList.contains('left') ? -1 : 1;
                initialVars.x = direction * 300;
                initialVars.rotation = direction * 15;
            } else if (effect === 'scale') {
                initialVars.scale = 0.2;
                initialVars.y = 100;
            } else if (effect === 'rotate') {
                initialVars.rotation = 180;
                initialVars.scale = 0;
            } else if (effect === 'flip') {
                initialVars.rotationX = 90;
                initialVars.y = 100;
            }

            // Main Image Animation
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: img,
                    start: "top 85%",
                    end: "top 30%",
                    scrub: 0.5, // Reduced from 1.5 for less 'laggy' feel
                }
            });

            tl.fromTo(img,
                initialVars,
                {
                    x: 0,
                    y: 0,
                    scale: 1,
                    rotation: 0,
                    rotationX: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power2.out"
                }
            );

            // Caption Animation
            const caption = img.querySelector('.caption-container');
            const line = img.querySelector('.caption-line');

            if (caption && line) {
                tl.to(caption, {
                    opacity: 1,
                    y: 0,
                    duration: 0.5,
                    ease: "power2.out"
                }, "-=0.2"); // Overlap slightly

                tl.to(line, {
                    width: '50%',
                    duration: 0.5,
                    ease: "power2.out"
                }, "-=0.3");
            }
        });

        // Message Section Animation
        gsap.from('.text-card', {
            scrollTrigger: {
                trigger: '.message-section',
                start: "top 90%", // Trigger earlier on mobile
                end: "top 20%",
                scrub: 1
            },
            y: 50,
            opacity: 0,
            duration: 1
        });

        // Background Text Parallax
        const texts = document.querySelectorAll('.bg-text');
        texts.forEach(text => {
            if (!text) return;
            gsap.to(text, {
                y: 100, // Move slightly down as we scroll up effectively (parallax)
                ease: "none",
                scrollTrigger: {
                    trigger: text.parentElement,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });
        });

        // Final Greeting
        gsap.from('.greetings', {
            scrollTrigger: {
                trigger: '.final-greeting',
                start: "top 75%"
            },
            scale: 0.8,
            opacity: 0,
            duration: 1.5,
            ease: "elastic.out(1, 0.5)"
        });
    }

    // Attempt Auto-play on Load (Best Effort)
    toggleMusic(true);

});
