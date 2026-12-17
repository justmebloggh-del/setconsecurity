/*
 * SETCON SECURITY: seasonal theme switch
 *
 * 'christmas' : Christmas red + forest green palette, festive strip with a
 *               countdown, string lights under the navbar, Santa hat on the
 *               logo, snowfall (with an off switch), holiday security
 *               checklist section and a footer greeting.
 * 'none'      : normal SETCON SECURITY look. Use this after the holidays.
 *
 * Everything Christmas lives in christmas.css and this file, so turning the
 * theme off is a one-word change below.
 */
const SEASONAL_THEME = 'christmas'; // 'christmas' | 'none'

(function () {
    if (SEASONAL_THEME !== 'christmas') return;

    // Added straight away (this file loads in <head>) so the page never
    // flashes the normal colours first.
    document.documentElement.classList.add('xmas');

    const SNOW_KEY = 'setcon-snow';

    /** Festive label for today's date (visitor's local time). */
    function seasonLabel(now) {
        const year = now.getFullYear();
        const christmas = new Date(year, 11, 25);
        const today = new Date(year, now.getMonth(), now.getDate());
        const days = Math.round((christmas - today) / 86400000);

        if (days > 1) return days + ' days to Christmas';
        if (days === 1) return 'Christmas Eve';
        if (days === 0) return 'Merry Christmas!';
        if (now.getMonth() === 0) return 'Happy New Year!';
        return 'Season\u2019s Greetings';
    }

    function el(tag, attrs, html) {
        const node = document.createElement(tag);
        Object.keys(attrs || {}).forEach((k) => node.setAttribute(k, attrs[k]));
        if (html) node.innerHTML = html;
        return node;
    }

    function addStrip() {
        const strip = el('div', { class: 'xmas-strip', role: 'region', 'aria-label': 'Season\u2019s greetings' },
            '<span aria-hidden="true">\uD83C\uDF84</span>' +
            '<span class="xmas-long">Merry Christmas &amp; a safe, secure New Year from SETCON SECURITY</span>' +
            '<span class="xmas-short">Merry Christmas from SETCON SECURITY</span>' +
            '<span class="xmas-pill"></span>' +
            '<a class="xmas-link" href="#holiday-security">Travelling this season? Secure your home first</a>');
        document.body.prepend(strip);

        const pill = strip.querySelector('.xmas-pill');
        const update = () => { pill.textContent = seasonLabel(new Date()); };
        update();
        // Re-check every hour so the countdown stays right on long visits.
        window.setInterval(update, 60 * 60 * 1000);
    }

    function addLights() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;
        const lights = el('div', { class: 'xmas-lights', 'aria-hidden': 'true' });
        const list = document.createElement('ul');
        for (let i = 0; i < 48; i++) list.appendChild(document.createElement('li'));
        lights.appendChild(list);
        navbar.appendChild(lights);
    }

    function addSantaHat() {
        const logo = document.querySelector('.navbar .logo');
        if (!logo) return;
        logo.insertAdjacentHTML('afterbegin',
            '<svg class="xmas-hat" viewBox="0 0 64 56" aria-hidden="true">' +
            '<path d="M6 44 C 10 22, 26 6, 46 8 C 52 9, 56 14, 58 22 L 50 26 C 46 20, 40 18, 34 22 C 26 28, 22 36, 22 44 Z" fill="#C8102E"/>' +
            '<path d="M46 8 C 52 9, 56 14, 58 22 L 54 24 C 52 17, 49 12, 44 10 Z" fill="#8E0B20"/>' +
            '<rect x="2" y="40" width="30" height="11" rx="5.5" fill="#FFFFFF" stroke="#E5E7EB"/>' +
            '<circle cx="56" cy="26" r="6.5" fill="#FFFFFF" stroke="#E5E7EB"/>' +
            '</svg>');
    }

    function showHolidaySection() {
        const section = document.getElementById('holiday-security');
        if (section) section.hidden = false;
    }

    function addFooterGreeting() {
        const bottom = document.querySelector('.footer-bottom');
        if (!bottom) return;
        bottom.parentNode.insertBefore(el('div', { class: 'xmas-greeting' },
            '<span aria-hidden="true">\uD83C\uDF84</span>' +
            '<span>Season\u2019s greetings from all of us at SETCON SECURITY. Thank you for trusting us to keep your home and business safe this year.</span>' +
            '<span aria-hidden="true">\u2728</span>'), bottom);
    }

    /* ---------- Snowfall ---------- */

    /** Saved choice, or the default: on unless the visitor prefers reduced motion. */
    function snowPref() {
        let saved = null;
        try { saved = window.localStorage.getItem(SNOW_KEY); } catch (e) { /* storage blocked */ }
        if (saved === 'on' || saved === 'off') return saved;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on';
    }

    function addSnow() {
        let stop = null;

        const button = el('button', { type: 'button', class: 'xmas-snow-toggle' },
            '<i class="fas fa-snowflake" aria-hidden="true"></i>');
        document.body.appendChild(button);

        function start() {
            const canvas = el('canvas', { class: 'xmas-snow', 'aria-hidden': 'true' });
            document.body.appendChild(canvas);
            const ctx = canvas.getContext('2d');
            if (!ctx) return () => canvas.remove();

            let width = 0;
            let height = 0;
            let flakes = [];
            let raf = 0;
            let last = performance.now();

            const makeFlake = (randomY) => ({
                x: Math.random() * width,
                y: randomY ? Math.random() * height : -10,
                r: 1 + Math.random() * 2.6,
                vy: 18 + Math.random() * 38,
                vx: -8 + Math.random() * 16,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.45 + Math.random() * 0.5,
            });

            const resize = () => {
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                width = window.innerWidth;
                height = window.innerHeight;
                canvas.width = width * dpr;
                canvas.height = height * dpr;
                canvas.style.width = width + 'px';
                canvas.style.height = height + 'px';
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                const target = Math.round(Math.min(110, (width * height) / 16000));
                flakes = Array.from({ length: target }, () => makeFlake(true));
            };

            const draw = (now) => {
                const dt = Math.min((now - last) / 1000, 0.05);
                last = now;
                ctx.clearRect(0, 0, width, height);
                ctx.fillStyle = '#ffffff';
                for (const f of flakes) {
                    f.phase += dt;
                    f.y += f.vy * dt;
                    f.x += (f.vx + Math.sin(f.phase) * 12) * dt;
                    if (f.y > height + 10) Object.assign(f, makeFlake(false));
                    if (f.x > width + 10) f.x = -10;
                    if (f.x < -10) f.x = width + 10;
                    ctx.globalAlpha = f.alpha;
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                raf = requestAnimationFrame(draw);
            };

            // Pause while the tab is hidden.
            const onVisibility = () => {
                cancelAnimationFrame(raf);
                if (!document.hidden) {
                    last = performance.now();
                    raf = requestAnimationFrame(draw);
                }
            };

            resize();
            raf = requestAnimationFrame(draw);
            window.addEventListener('resize', resize);
            document.addEventListener('visibilitychange', onVisibility);

            return () => {
                cancelAnimationFrame(raf);
                window.removeEventListener('resize', resize);
                document.removeEventListener('visibilitychange', onVisibility);
                canvas.remove();
            };
        }

        function apply(pref) {
            const on = pref === 'on';
            if (on && !stop) stop = start();
            if (!on && stop) { stop(); stop = null; }
            const label = on ? 'Turn snowfall off' : 'Turn snowfall on';
            button.setAttribute('aria-pressed', String(on));
            button.setAttribute('aria-label', label);
            button.title = label;
        }

        button.addEventListener('click', () => {
            const next = button.getAttribute('aria-pressed') === 'true' ? 'off' : 'on';
            try { window.localStorage.setItem(SNOW_KEY, next); } catch (e) { /* storage blocked */ }
            apply(next);
        });

        apply(snowPref());
    }

    function init() {
        addStrip();
        addLights();
        addSantaHat();
        showHolidaySection();
        addFooterGreeting();
        addSnow();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
