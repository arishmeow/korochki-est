import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { initializeDatabase } from './database.js';

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

let db;

initializeDatabase().then((database) => {
    db = database;
    app.listen(port, () => {
        console.log(`🚀 Сервер запущен на http://localhost:${port}`);
    });
});

// ========== АВТОРИЗАЦИЯ И РЕГИСТРАЦИЯ ==========

app.post('/api/register', async (req, res) => {
    const { login, password, full_name, phone, email } = req.body;
    
    const loginRegex = /^[a-zA-Z0-9]{6,}$/;
    const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!loginRegex.test(login)) {
        return res.status(400).json({ error: 'Логин должен содержать латиницу/цифры, минимум 6 символов' });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: 'Пароль минимум 8 символов' });
    }
    if (!phoneRegex.test(phone)) {
        return res.status(400).json({ error: 'Неверный формат телефона' });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Неверный формат email' });
    }

    try {
        const result = await db.run(
            'INSERT INTO users (login, password, full_name, phone, email) VALUES (?, ?, ?, ?, ?)',
            [login, password, full_name, phone, email]
        );
        res.json({ success: true, userId: result.lastID });
    } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
        } else {
            res.status(500).json({ error: 'Ошибка сервера' });
        }
    }
});

app.post('/api/login', async (req, res) => {
    const { login, password } = req.body;
    const user = await db.get('SELECT * FROM users WHERE login = ? AND password = ?', [login, password]);
    
    if (user) {
        const { password, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword });
    } else {
        res.status(401).json({ error: 'Неверный логин или пароль' });
    }
});

// ========== КУРСЫ ==========

app.get('/api/courses', async (req, res) => {
    const courses = await db.all('SELECT * FROM courses ORDER BY id DESC');
    res.json(courses);
});

app.get('/api/courses/:id', async (req, res) => {
    const { id } = req.params;
    const course = await db.get('SELECT * FROM courses WHERE id = ?', [id]);
    
    // Получаем отзывы на курс
    const reviews = await db.all(`
        SELECT reviews.*, users.full_name as user_name 
        FROM reviews 
        JOIN users ON reviews.user_id = users.id 
        WHERE course_id = ? 
        ORDER BY reviews.created_at DESC
    `, [id]);
    
    res.json({ course, reviews });
});

// ========== ЗАЯВКИ ==========

app.get('/api/applications/:userId', async (req, res) => {
    const { userId } = req.params;
    const applications = await db.all(`
        SELECT applications.*, courses.title as course_title 
        FROM applications 
        LEFT JOIN courses ON applications.course_id = courses.id
        WHERE user_id = ? 
        ORDER BY applications.id DESC
    `, [userId]);
    res.json(applications);
});

app.post('/api/applications', async (req, res) => {
    const { user_id, course_id, course_name, start_date, payment_method } = req.body;
    try {
        const result = await db.run(
            'INSERT INTO applications (user_id, course_id, course_name, start_date, payment_method) VALUES (?, ?, ?, ?, ?)',
            [user_id, course_id || null, course_name, start_date, payment_method]
        );
        res.json({ success: true, appId: result.lastID });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка создания заявки' });
    }
});

// ========== ОТЗЫВЫ ==========

app.post('/api/reviews', async (req, res) => {
    const { user_id, course_id, rating, comment } = req.body;
    try {
        const result = await db.run(
            'INSERT INTO reviews (user_id, course_id, rating, comment) VALUES (?, ?, ?, ?)',
            [user_id, course_id, rating, comment]
        );
        res.json({ success: true, reviewId: result.lastID });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка создания отзыва' });
    }
});

app.get('/api/reviews/user/:userId', async (req, res) => {
    const { userId } = req.params;
    const reviews = await db.all(`
        SELECT reviews.*, courses.title as course_title 
        FROM reviews 
        LEFT JOIN courses ON reviews.course_id = courses.id 
        WHERE user_id = ? 
        ORDER BY reviews.created_at DESC
    `, [userId]);
    res.json(reviews);
});

// ========== АДМИНКА ==========

app.get('/api/admin/applications', async (req, res) => {
    const applications = await db.all(`
        SELECT applications.*, users.full_name as user_name 
        FROM applications 
        JOIN users ON applications.user_id = users.id
        ORDER BY applications.id DESC
    `);
    res.json(applications);
});

app.put('/api/admin/applications/:id', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    await db.run('UPDATE applications SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true });

    // ========== АДМИНКА: УПРАВЛЕНИЕ КУРСАМИ ==========

// Получить все курсы (для админки)
app.get('/api/admin/courses', async (req, res) => {
    const courses = await db.all('SELECT * FROM courses ORDER BY id DESC');
    res.json(courses);
});

// Создать новый курс
app.post('/api/admin/courses', async (req, res) => {
    const { title, description, duration, price, category } = req.body;
    try {
        const result = await db.run(
            'INSERT INTO courses (title, description, duration, price, category) VALUES (?, ?, ?, ?, ?)',
            [title, description, duration, price, category]
        );
        res.json({ success: true, courseId: result.lastID });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка создания курса' });
    }
});

// Обновить курс
app.put('/api/admin/courses/:id', async (req, res) => {
    const { id } = req.params;
    const { title, description, duration, price, category } = req.body;
    try {
        await db.run(
            'UPDATE courses SET title = ?, description = ?, duration = ?, price = ?, category = ? WHERE id = ?',
            [title, description, duration, price, category, id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка обновления курса' });
    }
});

// Удалить курс
app.delete('/api/admin/courses/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.run('DELETE FROM courses WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка удаления курса' });
    }
});
});