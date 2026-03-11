const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const cors = require('cors');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const { startAiWorker } = require('./aiWorker');

const PORT = process.env.PORT || 5001;

cloudinary.config({
    cloud_name: 'dlmnievol',
    api_key: '365173165178178',
    api_secret: 'RHw8S9slXFHNEzxvKKltYiCgfnE',
    secure: true,
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } });

let db;
async function connectDb() {
    const dbPath = path.resolve(__dirname, './database.sqlite');
    console.log('Connecting to SQLite database at:', dbPath);
    db = await open({ filename: dbPath, driver: sqlite3.Database });
    console.log('Connected to SQLite database');

    // Ensure marketplace tables exist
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

    // Ensure analytics tables exist
    await db.exec(`
        CREATE TABLE IF NOT EXISTS user_activity (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            score INTEGER NOT NULL DEFAULT 1,
            activity_date DATE DEFAULT (DATE('now')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS user_time_spent (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            duration_seconds INTEGER NOT NULL,
            media_type TEXT,
            date DATA DEFAULT (DATE('now')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
}

// ════════════════════════════════════════════════════════════
// REGISTER ROUTES
// ════════════════════════════════════════════════════════════

connectDb().then(() => {
    // Inject dependencies into route modules
    const authRoutes = require('./routes/auth')(db);
    const miscRoutes = require('./routes/misc')(db);
    const usersRoutes = require('./routes/users')(db, upload);
    const communityRoutes = require('./routes/community')(db);
    const marketplaceRoutes = require('./routes/marketplace')(db);
    const coursesRoutes = require('./routes/courses')(db);
    const postsRoutes = require('./routes/posts')(db, upload);
    const adminRoutes = require('./routes/admin')(db, upload, cloudinary);
    const aiRoutes = require('./routes/ai')(db);

    // Mount routers
    app.use('/api', authRoutes);
    app.use('/api', miscRoutes);
    app.use('/api', usersRoutes);
    app.use('/api', communityRoutes);
    app.use('/api', marketplaceRoutes);
    app.use('/api', coursesRoutes);
    app.use('/api', postsRoutes);
    app.use('/api', aiRoutes);
    app.use('/api/admin', adminRoutes);

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
        startAiWorker(db);
    });
});
