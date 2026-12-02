 <script>
        // nav scroll state
        const nav = document.getElementById('siteNav');
        window.addEventListener('scroll', () => {
            nav.classList.toggle('scrolled', window.scrollY > 40);
        });

        // mobile menu toggle
        const burger = document.getElementById('burger');
        const navLinks = document.getElementById('navLinks');
        burger.addEventListener('click', () => navLinks.classList.toggle('open'));

        // toast helper
        const toastEl = document.getElementById('toast');
        let toastTimer = null;

        function showToast(text) {
            toastEl.textContent = text;
            toastEl.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
        }

        // robust in-page navigation: don't rely on default anchor jump / CSS
        // scroll-behavior alone, since some embedded/preview contexts block it.
        function goToSection(hash) {
            const target = document.querySelector(hash);
            if (!target) return;
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            target.classList.remove('flash');
            // restart animation
            void target.offsetWidth;
            target.classList.add('flash');
        }

        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', (e) => {
                const hash = a.getAttribute('href');
                if (!hash || hash === '#') return;
                e.preventDefault();
                navLinks.classList.remove('open');
                goToSection(hash);
                if (a.classList.contains('cta')) {
                    showToast('Menu below — or call +91 1234567890 to order ahead');
                }
            });
        });

        // social icons currently point nowhere real — say so instead of a silent dead click
        document.querySelectorAll('.social-row a').forEach(a => {
            a.addEventListener('click', (e) => {
                e.preventDefault();
                showToast('Social links go live when you connect real accounts');
            });
        });

        // scroll reveal
        const revealEls = document.querySelectorAll('.reveal');
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in');
                        io.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.15
            });
            revealEls.forEach(el => io.observe(el));
        } else {
            revealEls.forEach(el => el.classList.add('in'));
        }
        // safety net: reveal everything shortly after load even if the observer
        // never fires (e.g. very short/embedded viewports)
        setTimeout(() => revealEls.forEach(el => el.classList.add('in')), 900);

        // contact form fake-submit
        const form = document.getElementById('contactForm');
        const msg = document.getElementById('formMsg');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            msg.classList.add('show');
            showToast('Message sent — thanks for reaching out!');
            form.reset();
        });
    </script>