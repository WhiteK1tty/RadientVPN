document.addEventListener('DOMContentLoaded', () => {
    // ===== Mobile burger menu =====
    const burger = document.getElementById('burger');
    const mainNav = document.getElementById('mainNav');
    if (burger && mainNav) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('is-open');
            mainNav.classList.toggle('is-open');
        });
        // Close on link click
        mainNav.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                burger.classList.remove('is-open');
                mainNav.classList.remove('is-open');
            });
        });
        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!burger.contains(e.target) && !mainNav.contains(e.target)) {
                burger.classList.remove('is-open');
                mainNav.classList.remove('is-open');
            }
        });
    }

    // ===== Scroll reveal: локальный stagger по каждой секции =====
    const animated = document.querySelectorAll('.animate');
    const groupMap = new WeakMap();

    animated.forEach(el => {
        const group = el.closest('section, header, footer') || document.body;
        const list = groupMap.get(group) || [];
        list.push(el);
        groupMap.set(group, list);
    });

    animated.forEach(el => {
        const group = el.closest('section, header, footer') || document.body;
        const list = groupMap.get(group) || [];
        const index = list.indexOf(el);
        // максимум 6 шагов по 0.06s — ни один элемент не ждёт больше ~0.36s
        const step = Math.min(index, 5);
        el.style.transitionDelay = `${step * 0.06}s`;
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    animated.forEach(el => observer.observe(el));

    // ===== Hero video: плавный ping-pong без параллакса =====
    const heroVideo = document.querySelector('.hero-video');
    if (heroVideo) {
        heroVideo.removeAttribute('loop');
        heroVideo.removeAttribute('autoplay');
        heroVideo.muted = true;
        heroVideo.playsInline = true;
        heroVideo.preload = 'auto';

        let direction = 1;
        let lastFrame = 0;
        let rafId = 0;
        let running = false;
        const edge = 0.06;
        const speed = 1; // скорость в секундах видеовремени за секунду реального

        const step = (now) => {
            if (!running) return;
            if (!heroVideo.duration || !isFinite(heroVideo.duration)) {
                rafId = requestAnimationFrame(step);
                return;
            }
            if (!lastFrame) lastFrame = now;
            const delta = Math.min((now - lastFrame) / 1000, 0.05);
            lastFrame = now;

            const minT = edge;
            const maxT = Math.max(heroVideo.duration - edge, minT + 0.2);
            let next = heroVideo.currentTime + delta * speed * direction;

            if (next >= maxT) { next = maxT; direction = -1; }
            else if (next <= minT) { next = minT; direction = 1; }

            heroVideo.currentTime = next;
            rafId = requestAnimationFrame(step);
        };

        const start = () => {
            if (running) return;
            running = true;
            heroVideo.pause();
            try { heroVideo.currentTime = edge; } catch (_) {}
            lastFrame = 0;
            direction = 1;
            rafId = requestAnimationFrame(step);
        };

        const stop = () => {
            running = false;
            cancelAnimationFrame(rafId);
        };

        if (heroVideo.readyState >= 1 && heroVideo.duration) start();
        else heroVideo.addEventListener('loadedmetadata', start, { once: true });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stop();
            else start();
        });

        // Останавливаем, когда hero полностью ушёл из вьюпорта — экономит ресурсы
        const heroSection = document.querySelector('.hero');
        if (heroSection && 'IntersectionObserver' in window) {
            const heroObs = new IntersectionObserver((entries) => {
                entries.forEach(e => { e.isIntersecting ? start() : stop(); });
            }, { threshold: 0 });
            heroObs.observe(heroSection);
        }
    }

    // ===== Power button in phone mockup =====
    const powerButton = document.querySelector('.power-orb');
    const phoneStatus = document.querySelector('.phone-status');
    if (powerButton && phoneStatus) {
        powerButton.addEventListener('click', () => {
            const isOn = powerButton.classList.toggle('is-on');
            powerButton.classList.toggle('is-off', !isOn);
            phoneStatus.textContent = isOn ? 'Подключено' : 'Отключено';
            phoneStatus.classList.toggle('is-off', !isOn);
        });
    }

    // ===== Ripple effect =====
    document.querySelectorAll('.btn, .power-orb').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // ===== Count-up stats =====
    const countUpObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseFloat(el.dataset.target);
            const suffix = el.dataset.suffix || '';
            const duration = 1500;
            const start = performance.now();
            const animate = (now) => {
                const p = Math.min((now - start) / duration, 1);
                const ease = 1 - Math.pow(1 - p, 3);
                const current = target * ease;
                el.textContent = Number.isInteger(target)
                    ? Math.round(current) + suffix
                    : current.toFixed(1) + suffix;
                if (p < 1) requestAnimationFrame(animate);
            };
            requestAnimationFrame(animate);
            countUpObserver.unobserve(el);
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-target]').forEach(el => countUpObserver.observe(el));
});
