document.addEventListener('DOMContentLoaded', function () {
    // ===== Burger Menu =====
    var burger = document.getElementById('burger');
    var nav = document.getElementById('nav');
    if (burger && nav) {
        burger.addEventListener('click', function () {
            nav.classList.toggle('active');
            burger.classList.toggle('active');
        });
        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                nav.classList.remove('active');
                burger.classList.remove('active');
            });
        });
    }

    // ===== Login Modal =====
    var loginBtn = document.getElementById('loginBtn');
    var loginModal = document.getElementById('loginModal');
    var modalClose = document.getElementById('modalClose');

    function openModal() {
        if (loginModal) {
            loginModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    function closeModal() {
        if (loginModal) {
            loginModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (loginBtn) {
        loginBtn.addEventListener('click', function (e) {
            e.preventDefault();
            openModal();
        });
    }
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    if (loginModal) {
        loginModal.addEventListener('click', function (e) {
            if (e.target === loginModal) closeModal();
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && loginModal && loginModal.classList.contains('active')) {
            closeModal();
        }
    });

    // ===== Scroll Animations =====
    var animateEls = document.querySelectorAll('.service-card, .about__block, .contacts__info, .contacts__form, .hero__map');
    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-on-scroll', 'visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        animateEls.forEach(function (el) {
            el.classList.add('animate-on-scroll');
            observer.observe(el);
        });
    } else {
        // Fallback for older browsers
        animateEls.forEach(function (el) {
            el.classList.add('visible');
        });
    }

    // ===== Request Form Validation & Submit =====
    var requestForm = document.getElementById('requestForm');
    if (requestForm) {
        requestForm.addEventListener('submit', function (e) {
            var valid = true;
            var fields = requestForm.querySelectorAll('input[required], textarea[required]');

            fields.forEach(function (field) {
                field.classList.remove('error');
                if (!field.value.trim()) {
                    field.classList.add('error');
                    valid = false;
                }
            });

            // Email validation
            var emailField = requestForm.querySelector('input[type="email"]');
            if (emailField && emailField.value.trim()) {
                var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(emailField.value.trim())) {
                    emailField.classList.add('error');
                    valid = false;
                }
            }

            // Phone validation (optional: digits, +, -, spaces, parentheses)
            var phoneField = requestForm.querySelector('input[type="tel"]');
            if (phoneField && phoneField.value.trim()) {
                var phoneRegex = /^[+]?[\d\s\-()]{5,20}$/;
                if (!phoneRegex.test(phoneField.value.trim())) {
                    phoneField.classList.add('error');
                    valid = false;
                }
            }

            if (!valid) {
                e.preventDefault();
                var firstError = requestForm.querySelector('.error');
                if (firstError) firstError.focus();
            }
        });

        // Remove error class on input
        requestForm.querySelectorAll('input, textarea').forEach(function (field) {
            field.addEventListener('input', function () {
                this.classList.remove('error');
            });
        });
    }

    // ===== Smooth Scroll for Anchor Links (fallback) =====
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href === '#') return;
            var target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                var headerHeight = document.querySelector('.header') ? document.querySelector('.header').offsetHeight : 0;
                var targetPos = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });
});
