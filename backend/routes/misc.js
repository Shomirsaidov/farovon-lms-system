const express = require('express');

module.exports = (db) => {
    const router = express.Router();

    // Health
    router.get('/health', async (req, res) => {
        try {
            const tables = await db.all("SELECT name FROM sqlite_master WHERE type='table'");
            res.json({ status: 'ok', tables: tables.map(t => t.name) });
        } catch (e) { res.status(500).json({ status: 'error', error: e.message }); }
    });

    router.get('/locations', async (req, res) => {
        res.json(await db.all('SELECT * FROM company_locations'));
    });

    router.get('/positions', async (req, res) => {
        res.json(await db.all('SELECT * FROM job_positions'));
    });

    router.get('/interests', async (req, res) => {
        res.json(await db.all('SELECT * FROM interests'));
    });

    // Analytics
    router.post('/analytics/activity', async (req, res) => {
        const { user_id, score } = req.body;
        try {
            await db.run('INSERT INTO user_activity (user_id, score) VALUES (?, ?)', [user_id, score || 1]);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.post('/analytics/time', async (req, res) => {
        const { user_id, duration_seconds, media_type } = req.body;
        try {
            await db.run('INSERT INTO user_time_spent (user_id, duration_seconds, media_type) VALUES (?, ?, ?)',
                [user_id, duration_seconds, media_type || 'other']);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    // Leaderboard
    router.get('/leaderboard/users', async (req, res) => {
        try {
            const users = await db.all(`
                SELECT u.id, u.full_name, u.coins, u.avatar_url, l.name as location_name, p.title as position_title
                FROM users u
                LEFT JOIN company_locations l ON u.location_id = l.id
                LEFT JOIN job_positions p ON u.position_id = p.id
                ORDER BY u.coins DESC
            `);
            res.json(users);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    router.get('/leaderboard/departments', async (req, res) => {
        try {
            const depts = await db.all(`
                SELECT l.name as location_name, SUM(u.coins) as total_coins, COUNT(u.id) as user_count
                FROM users u
                JOIN company_locations l ON u.location_id = l.id
                GROUP BY l.id
                ORDER BY total_coins DESC
            `);
            res.json(depts);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    return router;
};
