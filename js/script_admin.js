document.addEventListener('DOMContentLoaded', async function () {
    const sb = window.supabaseClient;

    // Дожидаемся проверки сессии
    const session = await window.adminReady;
    if (!session) return;

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ===== Helpers =====
    function escapeHtml(str) {
        return String(str ?? '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    }
    function showAlert(containerId, message, type = 'error') {
        const box = document.getElementById(containerId);
        if (!box) return;
        const cls = type === 'success' ? 'alert alert--success' : 'alert alert--error';
        box.innerHTML = `<div class="${cls}">${escapeHtml(message)}</div>`;
        setTimeout(() => { box.innerHTML = ''; }, 5000);
    }
    function formatDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        return d.toLocaleString('ru-RU');
    }

    // ===== Logout =====
    document.getElementById('logoutBtn').addEventListener('click', async e => {
        e.preventDefault();
        await sb.auth.signOut();
        window.location.href = 'index.html';
    });

    // ===== Tabs =====
    const tabs = document.querySelectorAll('.admin-tab');
    const sections = document.querySelectorAll('.admin-section');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            sections.forEach(s => {
                s.classList.toggle('active', s.id === 'tab-' + tab.dataset.tab);
            });
        });
    });

    // ===== Modal helpers =====
    function openModal(el) { if (el) { el.classList.add('active'); document.body.style.overflow = 'hidden'; } }
    function closeModal(el) { if (el) { el.classList.remove('active'); document.body.style.overflow = ''; } }

    // ===== State =====
    let currentSearch = { q: '', field: 'fio', status: 'all' };

    // ===== Load requests =====
    async function loadRequests() {
        const container = document.getElementById('requests');
        let query = sb.from('requests').select('*').order('created_at', { ascending: false });

        if (currentSearch.q) {
            // Используем ilike для частичного совпадения без учёта регистра
            query = query.ilike(currentSearch.field, `%${currentSearch.q}%`);
        }
        if (currentSearch.status !== 'all') {
            query = query.eq('processed', currentSearch.status === 'true');
        }

        const { data, error } = await query;
        if (error) {
            container.innerHTML = '<p class="empty">Ошибка загрузки заявок.</p>';
            return;
        }
        if (!data.length) {
            container.innerHTML = '<p class="empty">Заявок не найдено.</p>';
            return;
        }

        container.innerHTML = data.map(r => `
            <div class="request-card" data-id="${r.id}">
                <div class="request-card__header">
                    <span class="request-card__date">${escapeHtml(formatDate(r.created_at))}</span>
                    <select class="status-select" data-id="${r.id}">
                        <option value="false" ${!r.processed ? 'selected' : ''}>Не обработана</option>
                        <option value="true" ${r.processed ? 'selected' : ''}>Обработана</option>
                    </select>
                </div>
                <div class="request-card__body">
                    <label>ФИО: <input type="text" class="field-fio" value="${escapeHtml(r.fio)}"></label>
                    <label>Телефон: <input type="tel" class="field-phone" value="${escapeHtml(r.phone)}"></label>
                    <label>Почта: <input type="email" class="field-email" value="${escapeHtml(r.email)}"></label>
                    <label>Обращение: <textarea class="field-message" rows="3">${escapeHtml(r.message)}</textarea></label>
                </div>
                <div class="request-card__actions">
                    <button class="btn btn--primary save-btn" data-id="${r.id}">Сохранить изменения</button>
                    <button class="btn btn--danger delete-btn" data-id="${r.id}">Удалить</button>
                </div>
            </div>
        `).join('');

        bindRequestEvents();
    }

    // ===== Load reviews =====
    async function loadReviews() {
        const container = document.getElementById('reviews');
        const { data, error } = await sb
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            container.innerHTML = '<p class="empty">Ошибка загрузки отзывов.</p>';
            return;
        }
        if (!data.length) {
            container.innerHTML = '<p class="empty">Отзывов не найдено.</p>';
            return;
        }

        container.innerHTML = data.map(rev => `
            <div class="review-card" data-id="${rev.id}">
                <div class="review-card__header">
                    <span class="review-card__date">${escapeHtml(formatDate(rev.created_at))}</span>
                    <label class="visibility-toggle">
                        <input type="checkbox" class="visibility-checkbox" data-id="${rev.id}" ${rev.visibility ? 'checked' : ''}>
                        <span class="visibility-label">${rev.visibility ? 'Видимый' : 'Невидимый'}</span>
                    </label>
                </div>
                <div class="review-card__body">
                    <label>Автор: <input type="text" class="field-author" value="${escapeHtml(rev.author)}"></label>
                    <label>Текст отзыва: <textarea class="field-text" rows="4">${escapeHtml(rev.text)}</textarea></label>
                </div>
                <div class="review-card__actions">
                    <button class="btn btn--primary save-review-btn" data-id="${rev.id}">Сохранить изменения</button>
                    <button class="btn btn--danger delete-review-btn" data-id="${rev.id}">Удалить</button>
                </div>
            </div>
        `).join('');

        bindReviewEvents();
    }

    // ===== Request events =====
    function bindRequestEvents() {
        // Save
        document.querySelectorAll('.save-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const card = btn.closest('.request-card');
                const id = btn.dataset.id;
                const fio = card.querySelector('.field-fio').value.trim();
                const phone = card.querySelector('.field-phone').value.trim();
                const email = card.querySelector('.field-email').value.trim();
                const message = card.querySelector('.field-message').value.trim();
                const processed = card.querySelector('.status-select').value === 'true';

                if (!fio || !phone || !email || !message) {
                    alert('Все поля обязательны для заполнения.');
                    return;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    alert('Некорректный email.');
                    return;
                }

                const { error } = await sb.from('requests')
                    .update({ fio, phone, email, message, processed })
                    .eq('id', id);

                if (error) {
                    alert('Ошибка: ' + error.message);
                } else {
                    alert('Изменения сохранены.');
                }
            });
        });

        // Delete button → open modal
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('deleteId').value = btn.dataset.id;
                openModal(document.getElementById('deleteModal'));
            });
        });
    }

    // ===== Review events =====
    function bindReviewEvents() {
        // Save
        document.querySelectorAll('.save-review-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const card = btn.closest('.review-card');
                const id = btn.dataset.id;
                const author = card.querySelector('.field-author').value.trim();
                const text = card.querySelector('.field-text').value.trim();
                const visibility = card.querySelector('.visibility-checkbox').checked;

                if (!author || !text) {
                    alert('Все поля обязательны для заполнения.');
                    return;
                }

                const { error } = await sb.from('reviews')
                    .update({ author, text, visibility })
                    .eq('id', id);

                if (error) {
                    alert('Ошибка: ' + error.message);
                } else {
                    alert('Изменения сохранены.');
                }
            });
        });

        // Visibility toggle
        document.querySelectorAll('.visibility-checkbox').forEach(cb => {
            cb.addEventListener('change', async () => {
                const id = cb.dataset.id;
                const visibility = cb.checked;
                const label = cb.closest('.visibility-toggle').querySelector('.visibility-label');

                const { error } = await sb.from('reviews')
                    .update({ visibility })
                    .eq('id', id);

                if (error) {
                    cb.checked = !cb.checked;
                    alert('Ошибка: ' + error.message);
                } else if (label) {
                    label.textContent = visibility ? 'Видимый' : 'Невидимый';
                }
            });
        });

        // Delete button
        document.querySelectorAll('.delete-review-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('deleteReviewId').value = btn.dataset.id;
                openModal(document.getElementById('deleteReviewModal'));
            });
        });
    }

    // ===== Search =====
    document.getElementById('searchForm').addEventListener('submit', e => {
        e.preventDefault();
        const q = document.getElementById('searchInput').value.trim();
        const field = document.querySelector('input[name="field"]:checked').value;
        currentSearch = { ...currentSearch, q, field };
        loadRequests();
    });
    document.getElementById('resetSearchBtn').addEventListener('click', () => {
        document.getElementById('searchInput').value = '';
        currentSearch = { q: '', field: 'fio', status: 'all' };
        document.querySelectorAll('.status-filter__btn').forEach(b => {
            b.classList.toggle('active', b.dataset.status === 'all');
        });
        loadRequests();
    });

    // ===== Status filter =====
    document.querySelectorAll('.status-filter__btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.status-filter__btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentSearch.status = btn.dataset.status;
            loadRequests();
        });
    });

    // ===== Password verification for delete =====
    async function verifyAdminPassword(password) {
        const email = session.user.email;
        // Проверяем пароль через повторный signIn (без потери сессии)
        const { error } = await sb.auth.signInWithPassword({ email, password });
        return !error;
    }

    // ===== Add request modal =====
    const addModal = document.getElementById('addModal');
    const addForm = document.getElementById('addForm');
    document.getElementById('addRequestBtn').addEventListener('click', () => openModal(addModal));
    document.getElementById('addModalClose').addEventListener('click', () => { closeModal(addModal); addForm.reset(); });
    addModal.addEventListener('click', e => { if (e.target === addModal) { closeModal(addModal); addForm.reset(); } });

    addForm.addEventListener('submit', async e => {
        e.preventDefault();
        const fio = addForm.fio.value.trim();
        const phone = addForm.phone.value.trim();
        const email = addForm.email.value.trim();
        const message = addForm.message.value.trim();

        if (!fio || !phone || !email || !message) {
            showAlert('addModalAlert', 'Все поля обязательны.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showAlert('addModalAlert', 'Некорректный email.');
            return;
        }

        const { error } = await sb.from('requests').insert({ fio, phone, email, message, processed: false });
        if (error) {
            showAlert('addModalAlert', 'Ошибка добавления: ' + error.message);
            return;
        }
        addForm.reset();
        closeModal(addModal);
        loadRequests();
    });

    // ===== Add review modal =====
    const addReviewModal = document.getElementById('addReviewModal');
    const addReviewForm = document.getElementById('addReviewForm');
    document.getElementById('addReviewBtn').addEventListener('click', () => openModal(addReviewModal));
    document.getElementById('addReviewModalClose').addEventListener('click', () => { closeModal(addReviewModal); addReviewForm.reset(); });
    addReviewModal.addEventListener('click', e => { if (e.target === addReviewModal) { closeModal(addReviewModal); addReviewForm.reset(); } });

    addReviewForm.addEventListener('submit', async e => {
        e.preventDefault();
        const author = addReviewForm.author.value.trim();
        const text = addReviewForm.text.value.trim();
        const visibility = addReviewForm.visibility.checked;

        if (!author || !text) {
            showAlert('addReviewModalAlert', 'Все поля обязательны.');
            return;
        }

        const { error } = await sb.from('reviews').insert({ author, text, visibility });
        if (error) {
            showAlert('addReviewModalAlert', 'Ошибка добавления: ' + error.message);
            return;
        }
        addReviewForm.reset();
        closeModal(addReviewModal);
        loadReviews();
    });

    // ===== Delete request modal =====
    const deleteModal = document.getElementById('deleteModal');
    const deleteForm = document.getElementById('deleteForm');
    document.getElementById('deleteModalClose').addEventListener('click', () => { closeModal(deleteModal); deleteForm.reset(); });
    deleteModal.addEventListener('click', e => { if (e.target === deleteModal) { closeModal(deleteModal); deleteForm.reset(); } });

    deleteForm.addEventListener('submit', async e => {
        e.preventDefault();
        const id = document.getElementById('deleteId').value;
        const password = deleteForm.password.value;

        const ok = await verifyAdminPassword(password);
        if (!ok) {
            showAlert('deleteModalAlert', 'Неверный пароль администратора. Удаление отменено.');
            return;
        }

        const { error } = await sb.from('requests').delete().eq('id', id);
        if (error) {
            showAlert('deleteModalAlert', 'Ошибка удаления: ' + error.message);
            return;
        }
        deleteForm.reset();
        closeModal(deleteModal);
        loadRequests();
    });

    // ===== Delete review modal =====
    const deleteReviewModal = document.getElementById('deleteReviewModal');
    const deleteReviewForm = document.getElementById('deleteReviewForm');
    document.getElementById('deleteReviewModalClose').addEventListener('click', () => { closeModal(deleteReviewModal); deleteReviewForm.reset(); });
    deleteReviewModal.addEventListener('click', e => { if (e.target === deleteReviewModal) { closeModal(deleteReviewModal); deleteReviewForm.reset(); } });

    deleteReviewForm.addEventListener('submit', async e => {
        e.preventDefault();
        const id = document.getElementById('deleteReviewId').value;
        const password = deleteReviewForm.password.value;

        const ok = await verifyAdminPassword(password);
        if (!ok) {
            showAlert('deleteReviewModalAlert', 'Неверный пароль администратора. Удаление отменено.');
            return;
        }

        const { error } = await sb.from('reviews').delete().eq('id', id);
        if (error) {
            showAlert('deleteReviewModalAlert', 'Ошибка удаления: ' + error.message);
            return;
        }
        deleteReviewForm.reset();
        closeModal(deleteReviewModal);
        loadReviews();
    });

    // ===== Escape закрывает модалки =====
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeModal(addModal);
            closeModal(addReviewModal);
            closeModal(deleteModal);
            closeModal(deleteReviewModal);
        }
    });

    // ===== Initial load =====
    await Promise.all([loadRequests(), loadReviews()]);
});
