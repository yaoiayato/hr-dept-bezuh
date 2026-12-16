<?php
session_start();
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../index.php');
    exit;
}

$fio = trim($_POST['fio'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$email = trim($_POST['email'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($fio === '' || $phone === '' || $email === '' || $message === '') {
    $_SESSION['error'] = 'Все поля обязательны для заполнения.';
    header('Location: ../index.php#contacts');
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $_SESSION['error'] = 'Некорректный email.';
    header('Location: ../index.php#contacts');
    exit;
}

if (mb_strlen($fio) > 255 || mb_strlen($phone) > 50 || mb_strlen($email) > 100) {
    $_SESSION['error'] = 'Слишком длинное значение в одном из полей.';
    header('Location: ../index.php#contacts');
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO requests (fio, phone, email, message, processed, created_at) VALUES (:fio, :phone, :email, :message, 0, NOW())");
    $stmt->execute([
        ':fio' => $fio,
        ':phone' => $phone,
        ':email' => $email,
        ':message' => $message,
    ]);
    $_SESSION['success'] = 'Заявка успешно отправлена! Мы свяжемся с вами в течение рабочего дня.';
} catch (PDOException $e) {
    $_SESSION['error'] = 'Ошибка при отправке заявки. Попробуйте позже.';
}

header('Location: ../index.php#contacts');
exit;
