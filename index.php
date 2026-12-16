<?php
session_start();
require_once 'php/db.php';

$success = $_SESSION['success'] ?? '';
$error = $_SESSION['error'] ?? '';
unset($_SESSION['success'], $_SESSION['error']);

try {
    $services = $pdo->query("SELECT * FROM services ORDER BY sort_order ASC, id ASC")->fetchAll();
    $reviews = $pdo->query("SELECT * FROM reviews ORDER BY created_at DESC")->fetchAll();
} catch (PDOException $e) {
    $services = [];
    $reviews = [];
}
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Отдел кадров — Консалтинговая компания</title>
    <link rel="stylesheet" href="css/styles.css">
</head>
<body>

<header class="header">
    <div class="header__inner">
        <a href="#" class="logo">🤝 <span>Отдел кадров</span></a>
        <button class="burger" id="burger" aria-label="Меню">
            <span></span><span></span><span></span>
        </button>
        <nav class="nav" id="nav">
            <a href="#services">Услуги</a>
            <a href="#about">О компании</a>
            <a href="#contacts">Контакты</a>
            <button class="btn btn--login" id="loginBtn">Войти</button>
        </nav>
    </div>
</header>

<div class="modal" id="loginModal">
    <div class="modal__content">
        <button class="modal__close" id="modalClose">&times;</button>
        <h3>Вход для сотрудников</h3>
        <?php if ($error): ?>
            <div class="alert alert--error"><?= htmlspecialchars($error) ?></div>
        <?php endif; ?>
        <form method="POST" action="php/login.php" class="form">
            <input type="text" name="login" placeholder="Логин" required>
            <input type="password" name="password" placeholder="Пароль" required>
            <button type="submit" class="btn btn--primary">Войти</button>
        </form>
    </div>
</div>

<section class="hero" id="hero">
    <div class="hero__inner">
        <h1>Отдел кадров</h1>
        <p class="hero__subtitle">Консалтинговая компания. Бизнес-консалтинг, Аутсорсинг, Аудиторская компания.</p>
        <p class="hero__desc">15 лет на рынке. Помогаем бизнесу и работникам решать кадровые вопросы.</p>
        <a href="#contacts" class="btn btn--bright">Оставить заявку</a>
        <div class="hero__contacts">
            <a href="tel:+79114523257">+7 (911) 452-32-57</a>
            <span>г. Калининград, площадь Калинина, 21</span>
        </div>
    </div>
    <div class="hero__map">
        <iframe src="https://yandex.ru/map-widget/v1/?um=constructor%3A8c59465fb8b225a7bb8cad280c6401d8f432038873e4c747c0a0170d04a83103&amp;source=constructor" width="100%" height="350" frameborder="0"></iframe>
    </div>
</section>

<section class="services" id="services">
    <h2>Услуги и цены</h2>
    <div class="services__grid">
        <?php if (empty($services)): ?>
            <p class="empty">Информация об услугах временно недоступна.</p>
        <?php else: ?>
            <?php foreach ($services as $s): ?>
                <div class="service-card">
                    <h3><?= htmlspecialchars($s['title']) ?></h3>
                    <p class="service-card__task"><strong>Задача клиента:</strong> <?= htmlspecialchars($s['task']) ?></p>
                    <p class="service-card__action"><strong>Действия компании:</strong> <?= htmlspecialchars($s['actions']) ?></p>
                    <p class="service-card__result"><strong>Результат:</strong> <?= htmlspecialchars($s['result']) ?></p>
                    <p class="service-card__price"><?= number_format((float)$s['price'], 0, '.', ' ') ?> ₽</p>
                </div>
            <?php endforeach; ?>
        <?php endif; ?>
    </div>
</section>

<section class="about" id="about">
    <h2>О компании и порядке работы</h2>
    <div class="about__inner">
        <div class="about__block">
            <h3>Кто оказывает услуги</h3>
            <p>ИП Безух Т. С. — консалтинговая компания «Отдел кадров». 15 лет на рынке. Специализируемся на бизнес-консалтинге, аутсорсинге и аудиторских услугах.</p>
        </div>
        <div class="about__block">
            <h3>Порядок работы</h3>
            <ol>
                <li>Вы оставляете заявку на сайте или по телефону.</li>
                <li>Мы отвечаем в течение 1 рабочего дня (обычно быстрее).</li>
                <li>Уточняем детали и предлагаем решение.</li>
                <li>Заключаем договор и приступаем к работе.</li>
                <li>Вы получаете результат и отчетные документы.</li>
            </ol>
        </div>
        <div class="about__block">
            <h3>Отзывы</h3>
            <?php if (empty($reviews)): ?>
                <p>Пока нет отзывов.</p>
            <?php else: ?>
                <?php foreach ($reviews as $r): ?>
                    <div class="review">
                        <p>«<?= htmlspecialchars($r['text']) ?>» — <?= htmlspecialchars($r['author']) ?></p>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
    </div>
</section>

<section class="contacts" id="contacts">
    <h2>Контакты и форма заявки</h2>
    <div class="contacts__inner">
        <div class="contacts__info">
            <p><strong>Телефон:</strong> <a href="tel:+79114523257">+7 (911) 452-32-57</a></p>
            <p><strong>Адрес:</strong> г. Калининград, площадь Калинина, 21</p>
        </div>
        <div class="contacts__form">
            <?php if ($success): ?>
                <div class="alert alert--success"><?= htmlspecialchars($success) ?></div>
            <?php endif; ?>
            <form method="POST" action="php/submit_request.php" class="form" id="requestForm">
                <input type="text" name="fio" placeholder="ФИО" required>
                <input type="tel" name="phone" placeholder="Телефон" required>
                <input type="email" name="email" placeholder="Почта" required>
                <textarea name="message" placeholder="Обращение / кейс" rows="5" required></textarea>
                <button type="submit" class="btn btn--bright">Отправить заявку</button>
            </form>
        </div>
    </div>
</section>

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

<script src="js/script.js"></script>
</body>
</html>
