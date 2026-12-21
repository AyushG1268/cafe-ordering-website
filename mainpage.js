
// Nav scroll state
const nav = document.getElementById('siteNav');

if (nav) {
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
    });
}

// Mobile menu toggle
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
    burger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
}

// Toast helper
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(text) {
    if (!toastEl) return;

    toastEl.textContent = text;
    toastEl.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 2600);
}

// In-page navigation
function goToSection(hash) {
    const target = document.querySelector(hash);

    if (!target) return;

    target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

    target.classList.remove('flash');

    void target.offsetWidth;

    target.classList.add('flash');
}

// Navigation links
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const hash = a.getAttribute('href');

        if (!hash || hash === '#') return;

        e.preventDefault();

        if (navLinks) {
            navLinks.classList.remove('open');
        }

        goToSection(hash);

        if (a.classList.contains('cta')) {
            showToast('Menu below — or call +91 1234567890 to order ahead');
        }
    });
});

// Social links
document.querySelectorAll('.social-row a').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();

        showToast('Social links go live when you connect real accounts');
    });
});

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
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

// Safety fallback: show all content
setTimeout(() => {
    revealEls.forEach(el => el.classList.add('in'));
}, 900);

// Contact form
const form = document.getElementById('contactForm');
const msg = document.getElementById('formMsg');

if (form) {
    form.addEventListener('submit', e => {
        e.preventDefault();

        if (msg) {
            msg.classList.add('show');
        }

        showToast('Message sent — thanks for reaching out!');

        form.reset();
    });
}

// Ensure reveal content is visible if JavaScript runs late
window.addEventListener('load', () => {
    revealEls.forEach(el => el.classList.add('in'));
});
