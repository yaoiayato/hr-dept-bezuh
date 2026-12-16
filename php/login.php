<?php
session_start();
require_once '../php/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../index.php');
    exit;
}

$login = trim($_POST['login'] ?? '');
$password = $_POST['password'] ?? '';

if ($login === '' || $password === '') {
    $_SESSION['error'] = 'Введите логин и пароль.';
    header('Location: ../index.php');
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id, login, password_hash FROM users WHERE login = :login AND role = 'admin' LIMIT 1");
    $stmt->execute([':login' => $login]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $user['id'];
        $_SESSION['admin_login'] = $user['login'];
        header('Location: index_admin.php');
        exit;
    }

    $_SESSION['error'] = 'Неверный логин или пароль.';
    header('Location: index.php');
    exit;
} catch (PDOException $e) {
    $_SESSION['error'] = 'Ошибка авторизации. Попробуйте позже.';
    header('Location: index.php');
    exit;
}
