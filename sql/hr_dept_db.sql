CREATE DATABASE IF NOT EXISTS hr_dept_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hr_dept_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fio VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    processed TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fio (fio),
    INDEX idx_phone (phone),
    INDEX idx_email (email),
    INDEX idx_processed (processed),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    task TEXT NOT NULL,
    actions TEXT NOT NULL,
    result TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    author VARCHAR(255) NOT NULL,
    text TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO requests (fio, phone, email, message, processed, created_at) VALUES
('Иванов Иван Иванович', '+7 (911) 111-22-33', 'ivanov@example.com', 'Нужен аудит кадровых документов для ООО «Ромашка».', 0, NOW() - INTERVAL 2 DAY),
('Петрова Мария Сергеевна', '+7 (911) 444-55-66', 'petrova@example.com', 'Интересует разработка локальных нормативных актов.', 1, NOW() - INTERVAL 1 DAY),
('Сидоров Алексей Петрович', '+7 (911) 777-88-99', 'sidorov@example.com', 'Помогите решить трудовой спор с работодателем.', 0, NOW() - INTERVAL 5 HOUR),
('Козлова Елена Викторовна', '+7 (911) 222-33-44', 'kozlova@example.com', 'Требуется ведение кадровых документов с 1С.', 1, NOW() - INTERVAL 3 HOUR),
('Морозов Дмитрий Андреевич', '+7 (911) 555-66-77', 'morozov@example.com', 'Консультация по увольнению "по статье".', 0, NOW() - INTERVAL 1 HOUR),
('Волкова Ольга Николаевна', '+7 (911) 333-44-55', 'volkova@example.com', 'Нужна помощь в защите прав работника при незаконном увольнении.', 0, NOW() - INTERVAL 30 MINUTE),
('Соколов Павел Андреевич', '+7 (911) 666-77-88', 'sokolov@example.com', 'Требуется аудит кадровых документов и разработка должностных инструкций.', 1, NOW() - INTERVAL 1 DAY),
('Лебедева Татьяна Ивановна', '+7 (911) 888-99-00', 'lebedeva@example.com', 'Интересует подготовка документов для дисциплинарного взыскания.', 0, NOW() - INTERVAL 2 HOUR),
('Новиков Сергей Владимирович', '+7 (911) 123-45-67', 'novikov@example.com', 'Нужно провести "спорное" увольнение сотрудника.', 0, NOW() - INTERVAL 15 MINUTE),
('Егорова Анна Дмитриевна', '+7 (911) 987-65-43', 'egorova@example.com', 'Консультация по трудовому праву для ИП.', 1, NOW() - INTERVAL 4 HOUR);

INSERT INTO services (title, task, actions, result, price, sort_order) VALUES
('Аудит кадровых документов', 'Проверить кадровые документы на соответствие требованиям.', 'Аудит кадровых документов с предоставлением отчетных документов.', 'Полный отчет о состоянии кадровой документации.', 5000.00, 1),
('Трудовое право', 'Урегулировать трудовые споры, подготовить документы к увольнению.', 'Консультирование и проведение мероприятий по урегулированию трудовых споров. Подготовка документов к увольнению "по статье". Подготовка документов для дисциплинарных взысканий.', 'Грамотно оформленные документы и разрешенные споры.', 5000.00, 2),
('Разработка локальных нормативных актов', 'Создать внутренние документы организации.', 'Разработка Правил внутреннего трудового распорядка, Должностных инструкций, Положения о защите персональных данных, Положения о заработной плате и системы премирования и прочее.', 'Комплект локальных нормативных актов.', 3000.00, 3),
('Защита прав работника', 'Решить трудовой спор с работодателем.', 'Помощь работникам в решении трудовых споров с работодателем. Разъяснение норм трудового права, прав работников и обязанностей работодателя.', 'Защита прав работника, разъяснение ситуации.', 2000.00, 4),
('Ведение кадровых документов', 'Ведение кадрового учета без штатного кадровика.', 'Ведение кадровых документов с применением программы 1С или без неё. Решение трудовых споров. Проведение "спорных" увольнений.', 'Полное кадровое сопровождение.', 3000.00, 5);

INSERT INTO reviews (author, text, created_at) VALUES
('ООО «Ромашка»', 'Помогли разобраться с увольнением сотрудника. Все четко и профессионально.', NOW() - INTERVAL 10 DAY),
('ИП Иванов', 'Аудит кадровых документов выявил ошибки, которые мы бы никогда не заметили. Спасибо!', NOW() - INTERVAL 7 DAY),
('Анна П.', 'Отстояли мои права в трудовом споре. Рекомендую.', NOW() - INTERVAL 3 DAY);
