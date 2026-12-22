document.addEventListener('DOMContentLoaded', () => {

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;

    // --- CUSTOM CURSOR ---
    // Appears on the first mouse move, so touch and keyboard users never see it.
    if (finePointer.matches) {
        const dot = document.getElementById('cursor-dot');
        const outline = document.getElementById('cursor-outline');
        let mx = 0, my = 0, ox = 0, oy = 0, cursorRaf = 0;

        const cursorFrame = () => {
            ox += (mx - ox) * 0.22;
            oy += (my - oy) * 0.22;
            outline.style.transform = `translate3d(${ox}px, ${oy}px, 0) translate(-50%, -50%)`;
            if (Math.abs(mx - ox) > 0.1 || Math.abs(my - oy) > 0.1) {
                cursorRaf = requestAnimationFrame(cursorFrame);
            } else {
                cursorRaf = 0;
            }
        };

        window.addEventListener('mousemove', (e) => {
            if (!root.classList.contains('has-cursor')) {
                root.classList.add('has-cursor');
                ox = e.clientX; oy = e.clientY;
            }
            mx = e.clientX; my = e.clientY;
            dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
            if (!cursorRaf) cursorRaf = requestAnimationFrame(cursorFrame);
        }, { passive: true });

        const hoverTargets = '.interactive-el, a, button, input, textarea';
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(hoverTargets)) {
                outline.style.setProperty('--cs', '1.5');
                outline.style.setProperty('--bc', 'var(--sienna)');
                dot.style.backgroundColor = 'var(--gold)';
            }
        });
        document.addEventListener('mouseout', (e) => {
            if (e.target.closest(hoverTargets)) {
                outline.style.setProperty('--cs', '1');
                outline.style.setProperty('--bc', 'var(--espresso)');
                dot.style.backgroundColor = 'var(--sienna)';
            }
        });
    }

    // --- HEADER: slim on scroll, tucks away on phones while reading down ---
    const header = document.getElementById('mainNav');
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 50);
        if (window.innerWidth <= 768) {
            if (y > lastY + 4 && y > 140 && !header.classList.contains('nav-open')) header.classList.add('nav-hidden');
            else if (y < lastY - 4) header.classList.remove('nav-hidden');
        } else {
            header.classList.remove('nav-hidden');
        }
        lastY = y;
    }, { passive: true });

    // --- PHONE MENU ---
    const navToggle = header.querySelector('.nav-toggle');
    const navLabel = navToggle.querySelector('.nav-toggle-label');
    const setMenu = (open) => {
        header.classList.toggle('nav-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navLabel.textContent = open ? 'Close' : 'Menu';
    };
    navToggle.addEventListener('click', () => setMenu(!header.classList.contains('nav-open')));
    header.querySelectorAll('nav a, .nav-brand').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 768) setMenu(false); });

    // --- PRIVACY POLICY MODAL ---
    const privacyTrigger = document.getElementById('privacy-trigger');
    const privacyModal = document.getElementById('privacy-modal');
    const modalClose = document.querySelector('.modal-close');

    if (privacyTrigger && privacyModal && modalClose) {
        const openModal = (e) => {
            e.preventDefault();
            privacyModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            modalClose.focus();
        };
        const closeModal = () => {
            privacyModal.classList.remove('active');
            document.body.style.overflow = 'auto';
            privacyTrigger.focus();
        };

        privacyTrigger.addEventListener('click', openModal);
        modalClose.addEventListener('click', closeModal);
        privacyModal.addEventListener('click', (e) => {
            if (e.target === privacyModal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && privacyModal.classList.contains('active')) closeModal();
        });
    }

    // --- ACCORDION ---
    const accordionItems = document.querySelectorAll('.accordion-item');
    // Rows toggle independently, so two roles can be read side by side.
    accordionItems.forEach(item => {
        const button = item.querySelector('.accordion-header');
        button.addEventListener('click', () => {
            const open = item.classList.toggle('active');
            button.setAttribute('aria-expanded', String(open));
        });
    });

    // --- SCROLL REVEAL ---
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal').forEach(el => revealOnScroll.observe(el));

    // --- SKILL BARS ---
    const skillFills = [...document.querySelectorAll('.skill-fill')];
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const fill = entry.target;
            const delay = reduced.matches ? 0 : skillFills.indexOf(fill) * 200;
            setTimeout(() => { fill.style.width = fill.dataset.width; }, delay);
            skillObserver.unobserve(fill);
        });
    }, { threshold: 0.4 });
    skillFills.forEach(bar => skillObserver.observe(bar));

    // --- EDUCATION TILT CARD ---
    const tiltCard = document.getElementById('tiltCard');
    if (tiltCard && finePointer.matches) {
        tiltCard.addEventListener('mousemove', (e) => {
            if (reduced.matches) return;
            const rect = tiltCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateY = ((x / rect.width) - 0.5) * 12;
            const rotateX = ((y / rect.height) - 0.5) * -12;
            tiltCard.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        tiltCard.addEventListener('mouseleave', () => {
            tiltCard.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
        });
    }

    // ==================================
    // THE SKY
    // One fixed layer. The sun drifts across it as you scroll down the page, the sky warms
    // as the hills in .dusk rise, and by the Skills section it is night.
    // ==================================
    const sky = document.querySelector('.sky');
    const sun = sky && sky.querySelector('.sun');
    const dusk = document.getElementById('dusk');
    if (sky && sun && dusk) initSky(sky, sun, dusk);

    function initSky(sky, sun, dusk) {
        const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
        const lerp = (a, b, t) => a + (b - a) * t;
        const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
        const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
        const mix = (c0, c1, t) => c0.map((v, i) => Math.round(lerp(v, c1[i], t)));
        const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

        // Sky colour by time of day t: 0 dawn at the top of the page, 0.3 late afternoon as the dusk block
        // arrives, 1 fully dark. Before the dusk block t follows the scroll; after it, the dusk progress.
        const SKY = [
            [0.00, '#E6BFA0'],   // dawn: a soft peach
            [0.07, '#EACB9C'],   // morning
            [0.17, '#E4C98F'],   // midday: the paper colour
            [0.25, '#E5C47F'],
            [0.31, '#E8B85E'],   // afternoon
            [0.42, '#E8A838'],   // gold hour
            [0.60, '#C84B11'],   // sienna
            [0.74, '#5B2A16'],
            [0.86, '#2C1810'],   // espresso night
        ].map(([t, c]) => [t, hex(c)]);

        const skyColor = (d) => {
            for (let i = 1; i < SKY.length; i++) {
                if (d <= SKY[i][0]) {
                    const [t0, c0] = SKY[i - 1], [t1, c1] = SKY[i];
                    return mix(c0, c1, (d - t0) / (t1 - t0));
                }
            }
            return SKY[SKY.length - 1][1];
        };

        const SUN_DAY = [hex('#F4C45F'), hex('#EBA24F')];
        const SUN_DUSK = [hex('#F7A93A'), hex('#D9531A')];
        const SUN_DAWN = [hex('#F5B16A'), hex('#E0703A')];

        let vw = 1, vh = 1, sunSize = 300, duskTop = 1, duskH = 1;
        const cur = { s: 0, d: 0 };
        let raf = 0, last = 0, fresh = true;

        const measure = () => {
            vw = root.clientWidth;
            vh = window.innerHeight;
            sunSize = sun.offsetWidth;
            const r = dusk.getBoundingClientRect();
            duskTop = r.top + window.scrollY;
            duskH = r.height;
            fresh = true;
            request();
        };

        const target = () => {
            const y = window.scrollY;
            let s = clamp(y / Math.max(1, duskTop));
            const y30 = Math.max(1, duskTop - vh + 0.30 * (duskH + vh));   // scroll position where dusk progress reaches 0.30
            const d = clamp((y + vh - duskTop) / (duskH + vh));
            let t = y < y30 ? 0.30 * (y / y30) : d;
            if (reduced.matches) {
                // clear steps instead of a slow slide
                s = 0;
                t = t < 0.08 ? 0.02 : t < 0.38 ? 0.17 : t < 0.62 ? 0.55 : 0.9;
            }
            return { s, d: t };
        };

        const paint = () => {
            const narrow = vw <= 768;
            const e = smooth(0, 1, cur.s);
            const x = lerp(narrow ? 0.46 : 0.36, narrow ? 0.54 : 0.64, e) * vw;
            // the sun climbs from the horizon to a midday peak, then sinks again
            const arc = e < 0.42 ? 0.34 + 0.11 * Math.pow((0.42 - e) / 0.42, 2)
                                 : 0.34 + 0.22 * Math.pow((e - 0.42) / 0.58, 2);
            const y = arc * vh;
            sun.style.transform = `translate3d(${(x - sunSize / 2).toFixed(1)}px, ${(y - sunSize / 2).toFixed(1)}px, 0)`;

            const style = sky.style;
            style.setProperty('--sky', rgb(skyColor(cur.d)));
            const dusky = smooth(0.35, 0.7, cur.d);
            const dawn = 1 - smooth(0, 0.2, cur.d / 0.30);   // sunrise colours at the very top
            const a = mix(mix(SUN_DAY[0], SUN_DUSK[0], dusky), SUN_DAWN[0], dawn);
            const b = mix(mix(SUN_DAY[1], SUN_DUSK[1], dusky), SUN_DAWN[1], dawn);
            style.setProperty('--sun-a', rgb(a));
            style.setProperty('--sun-b', rgb(b));
            style.setProperty('--halo', (0.9 * smooth(0.3, 0.55, cur.d)).toFixed(3));
            style.setProperty('--glow', smooth(0.34, 0.66, cur.d).toFixed(3));
            style.setProperty('--stars', smooth(0.56, 0.78, cur.d).toFixed(3));
        };

        const frame = (now) => {
            raf = 0;
            const t = target();
            const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
            last = now;
            if (reduced.matches || fresh) {
                cur.s = t.s; cur.d = t.d; fresh = false;
            } else {
                const k = 1 - Math.exp(-7 * dt);   // same ease at any frame rate
                cur.s += (t.s - cur.s) * k;
                cur.d += (t.d - cur.d) * k;
            }
            paint();
            if (Math.abs(t.s - cur.s) > 0.0004 || Math.abs(t.d - cur.d) > 0.0004) request();
        };

        function request() {
            if (!raf) raf = requestAnimationFrame(frame);
        }

        window.addEventListener('scroll', request, { passive: true });
        window.addEventListener('resize', measure);
        window.addEventListener('load', measure);
        if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
        reduced.addEventListener && reduced.addEventListener('change', () => { fresh = true; request(); });
        measure();
    }
});
