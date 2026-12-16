document.addEventListener('DOMContentLoaded', function () {
    // ===== Add Request Modal =====
    var addBtn = document.getElementById('addRequestBtn');
    var addModal = document.getElementById('addModal');
    var addModalClose = document.getElementById('addModalClose');
    var addForm = document.getElementById('addForm');

    function openAddModal() {
        if (addModal) {
            addModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    function closeAddModal() {
        if (addModal) {
            addModal.classList.remove('active');
            document.body.style.overflow = '';
            if (addForm) addForm.reset();
        }
    }

    if (addBtn) addBtn.addEventListener('click', openAddModal);
    if (addModalClose) addModalClose.addEventListener('click', closeAddModal);
    if (addModal) {
        addModal.addEventListener('click', function (e) {
            if (e.target === addModal) closeAddModal();
        });
    }

    if (addForm) {
        addForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var formData = new FormData(addForm);
            fetch('admin_api.php', { method: 'POST', body: formData })
                .then(function (r) { return r.json(); })
                .then(function (data) {
                    if (data.success) {
                        closeAddModal();
                        location.reload();
                    } else {
                        alert('Ошибка: ' + (data.error || 'неизвестная'));
                    }
                })
                .catch(function () {
                    alert('Ошибка соединения.');
                });
        });
    }

    // ===== Save Changes =====
    document.querySelectorAll('.save-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var card = btn.closest('.request-card');
            if (!card) return;
            var id = btn.dataset.id;
            var fio = card.querySelector('.field-fio').value;
            var phone = card.querySelector('.field-phone').value;
            var email = card.querySelector('.field-email').value;
            var message = card.querySelector('.field-message').value;
            var processed = card.querySelector('.status-select').value;

            // Client-side validation
            if (!fio.trim() || !phone.trim() || !email.trim() || !message.trim()) {
                alert('Все поля обязательны для заполнения.');
                return;
            }
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                alert('Некорректный email.');
                return;
            }

            var formData = new FormData();
            formData.append('action', 'update');
            formData.append('id', id);
            formData.append('fio', fio);
            formData.append('phone', phone);
            formData.append('email', email);
            formData.append('message', message);
            formData.append('processed', processed);

            fetch('admin_api.php', { method: 'POST', body: formData })
                .then(function (r) { return r.json(); })
                .then(function (data) {
                    if (data.success) {
                        alert('Изменения сохранены.');
                    } else {
                        alert('Ошибка: ' + (data.error || 'неизвестная'));
                    }
                })
                .catch(function () {
                    alert('Ошибка соединения.');
                });
        });
    });

    // ===== Delete Modal =====
    var deleteModal = document.getElementById('deleteModal');
    var deleteModalClose = document.getElementById('deleteModalClose');
    var deleteIdInput = document.getElementById('deleteId');
    var deleteForm = document.getElementById('deleteForm');

    function openDeleteModal(id) {
        if (deleteIdInput) deleteIdInput.value = id;
        if (deleteModal) {
            deleteModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    function closeDeleteModal() {
        if (deleteModal) {
            deleteModal.classList.remove('active');
            document.body.style.overflow = '';
            if (deleteForm) deleteForm.reset();
        }
    }

    document.querySelectorAll('.delete-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            openDeleteModal(btn.dataset.id);
        });
    });

    if (deleteModalClose) deleteModalClose.addEventListener('click', closeDeleteModal);
    if (deleteModal) {
        deleteModal.addEventListener('click', function (e) {
            if (e.target === deleteModal) closeDeleteModal();
        });
    }

    // Close modals with Escape
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (addModal && addModal.classList.contains('active')) closeAddModal();
            if (deleteModal && deleteModal.classList.contains('active')) closeDeleteModal();
        }
    });

    if (deleteForm) {
        deleteForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var formData = new FormData(deleteForm);
            fetch('admin_api.php', { method: 'POST', body: formData })
                .then(function (r) { return r.json(); })
                .then(function (data) {
                    if (data.success) {
                        closeDeleteModal();
                        location.reload();
                    } else {
                        alert(data.error || 'Ошибка удаления.');
                    }
                })
                .catch(function () {
                    alert('Ошибка соединения.');
                });
        });
    }
});
