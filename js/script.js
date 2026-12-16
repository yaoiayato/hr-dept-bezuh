document.addEventListener('DOMContentLoaded', async function () {
    const sb = window.supabaseClient;

    // ===== Year =====
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ===== Helpers =====
    function showAlert(containerId, message, type) {
        const box = document.getElementById(containerId);
        if (!box) return;
        const cls = type === 'success' ? 'alert alert--success' : 'alert alert--error';
        box.innerHTML = `<div class="${cls}">${escapeHtml(message)}</div>`;
        setTimeout(() => { box.innerHTML = ''; }, 6000);
    }
    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    }
    function formatPrice(n) {
        return Number(n).toLocaleString('ru-RU') + ' ₽';
    }

    // ===== Burger =====
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    if (burger && nav) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('active');
            burger.classList.toggle('active');
        });
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
                burger.classList.remove('active');
            });
        });
    }

    // ===== Modal helpers =====
    function openModal(el) {
        if (!el) return;
        el.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeModal(el) {
        if (!el) return;
        el.classList.remove('active');
        document.body.style.overflow = '';
    }

    // ===== Login Modal =====
    const loginBtn = document.getElementById('loginBtn');
    const loginModal = document.getElementById('loginModal');
    const modalClose = document.getElementById('modalClose');
    const loginForm = document.getElementById('loginForm');

    if (loginBtn) loginBtn.addEventListener('click', e => { e.preventDefault(); openModal(loginModal); });
    if (modalClose) modalClose.addEventListener('click', () => closeModal(loginModal));
    if (loginModal) loginModal.addEventListener('click', e => { if (e.target === loginModal) closeModal(loginModal); });

    if (loginForm) {
        loginForm.addEventListener('submit', async e => {
            e.preventDefault();
            const email = loginForm.email.value.trim();
            const password = loginForm.password.value;

            const { data, error } = await sb.auth.signInWithPassword({ email, password });
            if (error) {
                showAlert('loginAlert', 'Неверный email или пароль.', 'error');
                return;
            }

            // Проверяем, что пользователь — админ (запись в public.users)
            const { data: profile, error: profErr } = await sb
                .from('users')
                .select('role')
                .eq('id', data.user.id)
                .maybeSingle();

            if (profErr || !profile || profile.role !== 'admin') {
                await sb.auth.signOut();
                showAlert('loginAlert', 'Доступ только для администраторов.', 'error');
                return;
            }

            window.location.href = 'admin.html';
        });
    }

    // ===== Review Modal =====
    const reviewBtn = document.getElementById('reviewBtn');
    const reviewModal = document.getElementById('reviewModal');
    const reviewModalClose = document.getElementById('reviewModalClose');
    const reviewForm = document.getElementById('reviewForm');

    if (reviewBtn) reviewBtn.addEventListener('click', e => { e.preventDefault(); openModal(reviewModal); });
    if (reviewModalClose) reviewModalClose.addEventListener('click', () => closeModal(reviewModal));
    if (reviewModal) reviewModal.addEventListener('click', e => { if (e.target === reviewModal) closeModal(reviewModal); });

    // Escape закрывает все модалки
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeModal(loginModal);
            closeModal(reviewModal);
        }
    });

    // ===== Загрузка услуг =====
    async function loadServices() {
        const grid = document.getElementById('servicesGrid');
        if (!grid) return;

        const { data, error } = await sb
            .from('services')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('id', { ascending: true });

        if (error || !data || data.length === 0) {
            grid.innerHTML = '<p class="empty">Информация об услугах временно недоступна.</p>';
            return;
        }

        grid.innerHTML = data.map(s => `
            <div class="service-card">
                <h3>${escapeHtml(s.title)}</h3>
                <p class="service-card__task"><strong>Задача клиента:</strong> ${escapeHtml(s.task)}</p>
                <p class="service-card__action"><strong>Действия компании:</strong> ${escapeHtml(s.actions)}</p>
                <p class="service-card__result"><strong>Результат:</strong> ${escapeHtml(s.result)}</p>
                <p class="service-card__price">${formatPrice(s.price)}</p>
            </div>
        `).join('');
    }

    // ===== Загрузка отзывов =====
    async function loadReviews() {
        const list = document.getElementById('reviewsList');
        if (!list) return;

        const { data, error } = await sb
            .from('reviews')
            .select('author, text, created_at')
            .eq('visibility', true)
            .order('created_at', { ascending: false });

        if (error || !data || data.length === 0) {
            list.innerHTML = '<p>Пока нет отзывов.</p>';
            return;
        }

        list.innerHTML = data.map(r => `
            <div class="review">
                <p>«${escapeHtml(r.text)}» — ${escapeHtml(r.author)}</p>
            </div>
        `).join('');
    }

    // ===== Отправка отзыва =====
    if (reviewForm) {
        reviewForm.addEventListener('submit', async e => {
            e.preventDefault();
            const author = reviewForm.author.value.trim();
            const text = reviewForm.text.value.trim();
            if (!author || !text) {
                showAlert('reviewAlert', 'Заполните все поля.', 'error');
                return;
            }
            if (author.length > 255) {
                showAlert('reviewAlert', 'Имя слишком длинное.', 'error');
                return;
            }

            const { error } = await sb.from('reviews').insert({
                author,
                text,
                visibility: false
            }).select('');

            if (error) {
                showAlert('reviewAlert', 'Ошибка при отправке отзыва. Попробуйте позже.', 'error');
                return;
            }

            reviewForm.reset();
            closeModal(reviewModal);
            showAlert('reviewAlertSection', 'Спасибо! Ваш отзыв отправлен на модерацию.', 'success');
        });
    }

    // ===== Отправка заявки =====
    const requestForm = document.getElementById('requestForm');
    if (requestForm) {
        requestForm.addEventListener('submit', async e => {
            e.preventDefault();
            const fio = requestForm.fio.value.trim();
            const phone = requestForm.phone.value.trim();
            const email = requestForm.email.value.trim();
            const message = requestForm.message.value.trim();

            if (!fio || !phone || !email || !message) {
                showAlert('requestAlert', 'Все поля обязательны для заполнения.', 'error');
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showAlert('requestAlert', 'Некорректный email.', 'error');
                return;
            }
            if (!/^[+]?[\d\s\-()]{5,20}$/.test(phone)) {
                showAlert('requestAlert', 'Некорректный телефон.', 'error');
                return;
            }
            if (fio.length > 255 || phone.length > 50 || email.length > 100) {
                showAlert('requestAlert', 'Слишком длинное значение в одном из полей.', 'error');
                return;
            }

            const { error } = await sb.from('requests').insert({
                fio, phone, email, message, processed: false
            });

            if (error) {
                showAlert('requestAlert', 'Ошибка при отправке заявки. Попробуйте позже.', 'error');
                return;
            }

            requestForm.reset();
            showAlert('requestAlert', 'Заявка успешно отправлена! Мы свяжемся с вами в течение рабочего дня.', 'success');
        });
    }

    // ===== Scroll animations =====
    const animateEls = document.querySelectorAll('.service-card, .about__block, .contacts__info, .contacts__form, .hero__map');
    if ('IntersectionObserver' in window && animateEls.length) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-on-scroll', 'visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        animateEls.forEach(el => {
            el.classList.add('animate-on-scroll');
            observer.observe(el);
        });
    }

    // ===== Smooth scroll =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                const targetPos = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });

    // ===== Initial load =====
    await Promise.all([loadServices(), loadReviews()]);
});
