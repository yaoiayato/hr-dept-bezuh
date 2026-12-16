<?php
require_once '../php/db.php';

$login = 'admin';
$password = 'Pa$$w0rd';
$hash = password_hash($password, PASSWORD_DEFAULT);

try {
    $stmt = $pdo->prepare("SELECT id FROM users WHERE login = :login");
    $stmt->execute([':login' => $login]);
    $existing = $stmt->fetch();

    if ($existing) {
        $stmt = $pdo->prepare("UPDATE users SET password_hash = :hash, role = 'admin' WHERE login = :login");
        $stmt->execute([':hash' => $hash, ':login' => $login]);
        echo "Пароль администратора обновлен. Логин: admin, пароль: Pa\$\$w0rd";
    } else {
        $stmt = $pdo->prepare("INSERT INTO users (login, password_hash, role) VALUES (:login, :hash, 'admin')");
        $stmt->execute([':login' => $login, ':hash' => $hash]);
        echo "Пользователь-администратор создан. Логин: admin, пароль: Pa\$\$w0rd";
    }
} catch (PDOException $e) {
    echo "Ошибка: " . $e->getMessage();
}
