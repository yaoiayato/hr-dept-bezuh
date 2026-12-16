<?php
session_start();
require_once '../php/db.php';

header('Content-Type: application/json; charset=utf-8');

function jsonError($code, $message) {
    http_response_code($code);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION['admin_id'])) {
    jsonError(403, 'Доступ запрещен');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError(405, 'Метод не разрешен');
}

$action = $_POST['action'] ?? '';

if ($action === 'add') {
    $fio = trim($_POST['fio'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $message = trim($_POST['message'] ?? '');

    if ($fio === '' || $phone === '' || $email === '' || $message === '') {
        jsonError(422, 'Все поля обязательны.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError(422, 'Некорректный email.');
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO requests (fio, phone, email, message, processed, created_at) VALUES (:fio, :phone, :email, :message, 0, NOW())");
        $stmt->execute([':fio' => $fio, ':phone' => $phone, ':email' => $email, ':message' => $message]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()], JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        jsonError(500, 'Ошибка добавления.');
    }
    exit;
}

if ($action === 'update') {
    $id = (int)($_POST['id'] ?? 0);
    $fio = trim($_POST['fio'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $message = trim($_POST['message'] ?? '');
    $processed = (int)($_POST['processed'] ?? 0);

    if ($id <= 0 || $fio === '' || $phone === '' || $email === '' || $message === '') {
        jsonError(422, 'Некорректные данные.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError(422, 'Некорректный email.');
    }

    try {
        $stmt = $pdo->prepare("UPDATE requests SET fio = :fio, phone = :phone, email = :email, message = :message, processed = :processed WHERE id = :id");
        $stmt->execute([':fio' => $fio, ':phone' => $phone, ':email' => $email, ':message' => $message, ':processed' => $processed, ':id' => $id]);
        echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        jsonError(500, 'Ошибка обновления.');
    }
    exit;
}

if ($action === 'delete') {
    $id = (int)($_POST['id'] ?? 0);
    $password = $_POST['password'] ?? '';

    if ($id <= 0 || $password === '') {
        jsonError(422, 'Введите пароль администратора.');
    }

    $stmt = $pdo->prepare("SELECT password_hash FROM users WHERE id = :id AND role = 'admin'");
    $stmt->execute([':id' => $_SESSION['admin_id']]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        jsonError(403, 'Неверный пароль администратора. Удаление отменено.');
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM requests WHERE id = :id");
        $stmt->execute([':id' => $id]);
        echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        jsonError(500, 'Ошибка удаления.');
    }
    exit;
}

jsonError(400, 'Неизвестное действие');
