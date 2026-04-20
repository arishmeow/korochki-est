import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'korochki.db');

export async function initializeDatabase() {
    const db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    await db.exec('PRAGMA foreign_keys = ON;');

    // Таблица пользователей
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            login TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin'))
        );

        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            course_id INTEGER,
            course_name TEXT NOT NULL,
            start_date TEXT NOT NULL,
            payment_method TEXT NOT NULL CHECK(payment_method IN ('cash', 'transfer')),
            status TEXT DEFAULT 'Новая' CHECK(status IN ('Новая', 'Идет обучение', 'Обучение завершено')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
            FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE SET NULL
        );

        -- Таблица курсов
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            duration TEXT,
            price TEXT,
            category TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Таблица отзывов
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            course_id INTEGER,
            rating INTEGER CHECK(rating >= 1 AND rating <= 5),
            comment TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
            FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE SET NULL
        );
    `);

    // Создаём админа
    const admin = await db.get("SELECT * FROM users WHERE login = 'Admin'");
    if (!admin) {
        await db.run(`
            INSERT INTO users (login, password, full_name, phone, email, role)
            VALUES ('Admin', 'KorokNET', 'Главный Администратор', '8(000)000-00-00', 'admin@korochki.ru', 'admin')
        `);
        console.log('✅ Администратор создан: Admin / KorokNET');
    }

    // Добавляем тестовые курсы, если их нет
    const coursesCount = await db.get("SELECT COUNT(*) as count FROM courses");
    if (coursesCount.count === 0) {
        const courses = [
            ['Веб-разработка на JavaScript', 'Полный курс по современной веб-разработке. HTML, CSS, JavaScript, React, Node.js', '6 месяцев', '45 000 ₽', 'Программирование'],
            ['Python для начинающих', 'Изучите Python с нуля до создания собственных приложений', '4 месяца', '35 000 ₽', 'Программирование'],
            ['Data Science и машинное обучение', 'Анализ данных, нейронные сети, искусственный интеллект', '8 месяцев', '65 000 ₽', 'Data Science'],
            ['UX/UI Дизайн', 'Проектирование интерфейсов, работа в Figma, создание дизайн-систем', '5 месяцев', '40 000 ₽', 'Дизайн'],
            ['Мобильная разработка на Flutter', 'Создание кроссплатформенных приложений для iOS и Android', '5 месяцев', '42 000 ₽', 'Мобильная разработка'],
            ['DevOps и облачные технологии', 'Docker, Kubernetes, AWS, CI/CD', '6 месяцев', '55 000 ₽', 'DevOps']
        ];
        
        for (const course of courses) {
            await db.run(
                'INSERT INTO courses (title, description, duration, price, category) VALUES (?, ?, ?, ?, ?)',
                course
            );
        }
        console.log('✅ Добавлено 6 тестовых курсов');
    }

    return db;
}