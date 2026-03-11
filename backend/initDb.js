const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

async function initDb() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await db.exec(`CREATE TABLE IF NOT EXISTS company_locations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL)`);
    await db.exec(`CREATE TABLE IF NOT EXISTS job_positions (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)`);
    await db.exec(`CREATE TABLE IF NOT EXISTS interests (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL)`);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, phone TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL, registration_role TEXT NOT NULL,
            location_id INTEGER, position_id INTEGER, status TEXT, experience TEXT,
            emergency_phone TEXT, emergency_email TEXT,
            avatar_url TEXT, avatar_public_id TEXT,
            coins INTEGER DEFAULT 0,
            seed_level INTEGER DEFAULT 1,
            FOREIGN KEY (location_id) REFERENCES company_locations(id),
            FOREIGN KEY (position_id) REFERENCES job_positions(id)
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'admin'
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS user_interests (
            user_id INTEGER, interest_id INTEGER,
            PRIMARY KEY (user_id, interest_id),
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (interest_id) REFERENCES interests(id)
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS lesson_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            course_id INTEGER,
            lesson_id INTEGER,
            status TEXT,
            last_interaction DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
            FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
            UNIQUE(user_id, lesson_id)
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS user_certificates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            course_id INTEGER NOT NULL,
            issue_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            certificate_hash TEXT UNIQUE NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
            UNIQUE(user_id, course_id)
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL, description TEXT, category TEXT,
            cover_url TEXT, cover_public_id TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS lessons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            display_order INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS course_materials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id INTEGER,
            lesson_id INTEGER,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            cdn_url TEXT,
            cloudinary_public_id TEXT,
            resource_type TEXT,
            file_format TEXT,
            file_size INTEGER,
            display_order INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (course_id) REFERENCES courses(id),
            FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE SET NULL
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS ai_jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            material_id INTEGER NOT NULL,
            status TEXT DEFAULT 'pending',
            error TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (material_id) REFERENCES course_materials(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS ai_material_chunks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            material_id INTEGER,
            course_id INTEGER,
            lesson_id INTEGER,
            chunk_index INTEGER,
            content TEXT,
            embedding_json TEXT,
            FOREIGN KEY (material_id) REFERENCES course_materials(id) ON DELETE CASCADE,
            FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
            FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            author_name TEXT,
            author_role TEXT,
            title TEXT NOT NULL,
            content_json TEXT NOT NULL,
            banner_url TEXT,
            banner_public_id TEXT,
            likes_count INTEGER DEFAULT 0,
            comments_count INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS post_likes (
            user_id INTEGER NOT NULL,
            post_id INTEGER NOT NULL,
            PRIMARY KEY (user_id, post_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS post_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            post_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS post_tags (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            post_id INTEGER NOT NULL,
            FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS community_topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            description TEXT
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS community_questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            topic_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            upvotes INTEGER DEFAULT 0,
            answers_count INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (topic_id) REFERENCES community_topics(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS community_answers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            parent_id INTEGER,
            content TEXT NOT NULL,
            upvotes INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (question_id) REFERENCES community_questions(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES community_answers(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS community_votes (
            user_id INTEGER NOT NULL,
            target_type TEXT NOT NULL, -- 'question' | 'answer'
            target_id INTEGER NOT NULL,
            vote INTEGER NOT NULL, -- 1 = up, -1 = down
            PRIMARY KEY (user_id, target_type, target_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS marketplace_products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            price INTEGER NOT NULL,
            image_url TEXT,
            image_public_id TEXT,
            stock_count INTEGER DEFAULT 100,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS user_purchases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            coins_spent INTEGER NOT NULL,
            purchase_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES marketplace_products(id) ON DELETE CASCADE
        )
    `);

    // Seed default topics
    const topicCount = await db.get('SELECT COUNT(*) as count FROM community_topics');
    if (topicCount.count === 0) {
        await db.run('INSERT INTO community_topics (name, description) VALUES (?, ?), (?, ?), (?, ?), (?, ?)', [
            'Рабочие вопросы', 'Вопросы по ежедневным задачам и процессам',
            'HR и Кадры', 'Отгулы, зарплата, справки',
            'IT Поддержка', 'Проблемы с техникой, доступы, софт',
            'Идеи и Предложения', 'Идеи по улучшению жизни в компании'
        ]);
    }

    // Seed base data
    const locationCount = await db.get('SELECT COUNT(*) as count FROM company_locations');
    if (locationCount.count === 0) {
        await db.run('INSERT INTO company_locations (name) VALUES (?), (?), (?)',
            ['Душанбе (Головной офис)', 'Худжанд', 'Бохтар']);
        await db.run('INSERT INTO job_positions (title) VALUES (?), (?), (?)',
            ['Менеджер по продажам', 'HR-специалист', 'Разработчик']);

        const interests = [
            { name: 'Управление проектами', category: 'Professional' },
            { name: 'Стратегическое мышление', category: 'Professional' },
            { name: 'Финансовая грамотность', category: 'Professional' },
            { name: 'Маркетинг и брендинг', category: 'Professional' },
            { name: 'Анализ данных', category: 'Professional' },
            { name: 'Переговоры и продажи', category: 'Professional' },
            { name: 'HR и управление людьми', category: 'Professional' },
            { name: 'Public Speaking', category: 'Skills' },
            { name: 'Критическое мышление', category: 'Skills' },
            { name: 'Тайм-менеджмент', category: 'Skills' },
            { name: 'Английский язык', category: 'Skills' },
            { name: 'Таджикский язык', category: 'Skills' },
            { name: 'Русский язык', category: 'Skills' },
            { name: 'Китайский язык', category: 'Skills' },
            { name: 'Написание текстов', category: 'Skills' },
            { name: 'Работа с Excel', category: 'Skills' },
            { name: 'Психология', category: 'Personal' },
            { name: 'Чтение деловой литературы', category: 'Personal' },
            { name: 'Философия и этика', category: 'Personal' },
            { name: 'Медитация и осознанность', category: 'Personal' },
            { name: 'Физическая активность', category: 'Personal' },
            { name: 'История и культура', category: 'Personal' },
            { name: 'Путешествия и география', category: 'Personal' },
        ];
        for (const i of interests) {
            await db.run('INSERT INTO interests (name, category) VALUES (?, ?)', [i.name, i.category]);
        }
    }

    // Seed marketplace products
    const productCount = await db.get('SELECT COUNT(*) as count FROM marketplace_products');
    if (productCount.count === 0) {
        const products = [
            {
                title: 'Брендированная футболка Farovon',
                description: 'Качественная хлопковая футболка с логотипом компании. Доступны разные размеры.',
                price: 500,
                image_url: 'https://res.cloudinary.com/demo/image/upload/v1631234567/tshirt.png',
                stock_count: 50
            },
            {
                title: 'Термокружка с гравировкой',
                description: 'Стильная термокружка, которая сохранит ваш напиток горячим в течение всего рабочего дня.',
                price: 750,
                image_url: 'https://res.cloudinary.com/demo/image/upload/v1631234568/mug.png',
                stock_count: 30
            },
            {
                title: 'Рюкзак для ноутбука',
                description: 'Вместительный и надежный рюкзак с защитным отделением для ноутбука до 15.6 дюймов.',
                price: 1500,
                image_url: 'https://res.cloudinary.com/demo/image/upload/v1631234569/backpack.png',
                stock_count: 15
            },
            {
                title: 'Набор канцелярии Premium',
                description: 'Блокнот в кожаном переплете и ручка Parker с логотипом компании.',
                price: 1200,
                image_url: 'https://res.cloudinary.com/demo/image/upload/v1631234570/notebook.png',
                stock_count: 20
            },
            {
                title: 'Сертификат в кафе на 100 TJS',
                description: 'Электронный сертификат на посещение любого кафе-партнера. Приятного аппетита!',
                price: 1000,
                image_url: 'https://res.cloudinary.com/demo/image/upload/v1631234571/certificate.png',
                stock_count: 100
            }
        ];
        for (const p of products) {
            await db.run(
                'INSERT INTO marketplace_products (title, description, price, image_url, stock_count) VALUES (?, ?, ?, ?, ?)',
                [p.title, p.description, p.price, p.image_url, p.stock_count]
            );
        }
    }

    // Seed admin (idempotent)
    const adminExists = await db.get('SELECT id FROM admins WHERE email = ?', ['admin@farovon.tj']);
    if (!adminExists) {
        await db.run(
            'INSERT INTO admins (full_name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Администратор ФАРОВОН', 'admin@farovon.tj', 'Admin2024!', 'superadmin']
        );
        console.log('Admin seeded: admin@farovon.tj / Admin2024!');
    }

    console.log('Database initialized successfully.');
    await db.close();
}

initDb().catch(err => { console.error('Error initializing database:', err); });
