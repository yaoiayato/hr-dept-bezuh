<?php
session_start();
require_once '../php/db.php';

if (!isset($_SESSION['admin_id'])) {
    header('Location: ../index.php');
    exit;
}

$success = $_SESSION['success'] ?? '';
$error = $_SESSION['error'] ?? '';
unset($_SESSION['success'], $_SESSION['error']);

$q = trim($_GET['q'] ?? '');
$field = $_GET['field'] ?? 'fio';
$allowed = ['fio', 'phone', 'email'];
if (!in_array($field, $allowed, true)) {
    $field = 'fio';
}

try {
    if ($q !== '') {
        $stmt = $pdo->prepare("SELECT * FROM requests WHERE $field LIKE :q ORDER BY created_at DESC");
        $stmt->execute([':q' => '%' . $q . '%']);
    } else {
        $stmt = $pdo->query("SELECT * FROM requests ORDER BY created_at DESC");
    }
    $requests = $stmt->fetchAll();
} catch (PDOException $e) {
    $requests = [];
    $error = 'Ошибка загрузки заявок.';
}
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Админ-панель — Отдел кадров</title>
    <link rel="stylesheet" href="../css/styles.css">
    <link rel="stylesheet" href="../css/styles_admin.css">
</head>
<body>

<header class="header">
    <div class="header__inner">
        <a href="index_admin.php" class="logo">🤝 <span>Отдел кадров</span></a>
        <div class="admin-nav">
            <a href="../index.php" class="btn btn--outline">Главная сайта</a>
            <a href="../php/logout.php" class="btn btn--outline">Выйти</a>
        </div>
    </div>
</header>

<main class="admin-main">
    <?php if ($success): ?>
        <div class="alert alert--success"><?= htmlspecialchars($success) ?></div>
    <?php endif; ?>
    <?php if ($error): ?>
        <div class="alert alert--error"><?= htmlspecialchars($error) ?></div>
    <?php endif; ?>

    <div class="admin-toolbar">
        <form method="GET" action="index_admin.php" class="search-form" id="searchForm">
            <input type="text" name="q" placeholder="Поиск..." value="<?= htmlspecialchars($q) ?>">
            <label><input type="radio" name="field" value="fio" <?= $field === 'fio' ? 'checked' : '' ?>> ФИО</label>
            <label><input type="radio" name="field" value="phone" <?= $field === 'phone' ? 'checked' : '' ?>> Телефон</label>
            <label><input type="radio" name="field" value="email" <?= $field === 'email' ? 'checked' : '' ?>> Почта</label>
            <button type="submit" class="btn btn--primary">Найти</button>
            <a href="index_admin.php" class="btn btn--outline">Сброс</a>
        </form>
        <button class="btn btn--bright" id="addRequestBtn">Добавить заявку</button>
    </div>

    <div class="requests" id="requests">
        <?php if (empty($requests)): ?>
            <p class="empty">Заявок не найдено.</p>
        <?php else: ?>
            <?php foreach ($requests as $r): ?>
                <div class="request-card" data-id="<?= (int)$r['id'] ?>">
                    <div class="request-card__header">
                        <span class="request-card__date"><?= htmlspecialchars($r['created_at']) ?></span>
                        <select class="status-select" data-id="<?= (int)$r['id'] ?>">
                            <option value="0" <?= !$r['processed'] ? 'selected' : '' ?>>Не обработана</option>
                            <option value="1" <?= $r['processed'] ? 'selected' : '' ?>>Обработана</option>
                        </select>
                    </div>
                    <div class="request-card__body">
                        <label>ФИО: <input type="text" class="field-fio" value="<?= htmlspecialchars($r['fio']) ?>"></label>
                        <label>Телефон: <input type="tel" class="field-phone" value="<?= htmlspecialchars($r['phone']) ?>"></label>
                        <label>Почта: <input type="email" class="field-email" value="<?= htmlspecialchars($r['email']) ?>"></label>
                        <label>Обращение: <textarea class="field-message" rows="3"><?= htmlspecialchars($r['message']) ?></textarea></label>
                    </div>
                    <div class="request-card__actions">
                        <button class="btn btn--primary save-btn" data-id="<?= (int)$r['id'] ?>">Сохранить изменения</button>
                        <button class="btn btn--danger delete-btn" data-id="<?= (int)$r['id'] ?>">Удалить</button>
                    </div>
                </div>
            <?php endforeach; ?>
        <?php endif; ?>
    </div>
</main>

<div class="modal" id="addModal">
    <div class="modal__content">
        <button class="modal__close" id="addModalClose">&times;</button>
        <h3>Добавить заявку</h3>
        <form class="form" id="addForm">
            <input type="hidden" name="action" value="add">
            <input type="text" name="fio" placeholder="ФИО" required>
            <input type="tel" name="phone" placeholder="Телефон" required>
            <input type="email" name="email" placeholder="Почта" required>
            <textarea name="message" placeholder="Обращение" rows="4" required></textarea>
            <button type="submit" class="btn btn--primary">Добавить</button>
        </form>
    </div>
</div>

<div class="modal" id="deleteModal">
    <div class="modal__content">
        <button class="modal__close" id="deleteModalClose">&times;</button>
        <h3>Подтверждение удаления</h3>
        <p>Вы уверены, что хотите удалить заявку? Введите пароль администратора для подтверждения.</p>
        <form class="form" id="deleteForm">
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="id" id="deleteId" value="">
            <input type="password" name="password" placeholder="Пароль администратора" required>
            <button type="submit" class="btn btn--danger">Удалить</button>
        </form>
    </div>
</div>

<footer class="footer">
    <div class="footer__inner">
        <div class="footer__contacts">
            <p>+7 (911) 452-32-57</p>
            <p>г. Калининград, площадь Калинина, 21</p>
        </div>
        <div class="footer__copy">
            <p>&copy; <?= date('Y') ?> Отдел кадров. Все права защищены.</p>
            <a href="#">Руководство пользователя</a>
        </div>
    </div>
</footer>

<script src="../js/script_admin.js"></script>
</body>
</html>
