const express = require('express');

module.exports = (db) => {
    const router = express.Router();

    router.post('/register', async (req, res) => {
        const { full_name, email, phone, password, registration_role, location_id, position_id, status, experience, emergency_phone, emergency_email, selected_interests } = req.body;
        try {
            const result = await db.run(`
                INSERT INTO users (full_name, email, phone, password, registration_role, location_id, position_id, status, experience, emergency_phone, emergency_email)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [full_name, email, phone, password, registration_role, location_id, position_id, status, experience, emergency_phone, emergency_email]);
            const userId = result.lastID;
            if (selected_interests?.length > 0) {
                for (const id of selected_interests) await db.run('INSERT INTO user_interests (user_id, interest_id) VALUES (?, ?)', [userId, id]);
            }
            res.status(201).json({ message: 'User registered successfully', userId });
        } catch (err) {
            console.error(err);
            res.status(err.message.includes('UNIQUE') ? 400 : 500).json({ error: err.message.includes('UNIQUE') ? 'Email or phone already exists' : 'Internal server error' });
        }
    });

    router.post('/login', async (req, res) => {
        let { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email и пароль обязательны' });
    
        email = email.trim().toLowerCase();
    
        try {
            const userRow = await db.get(`
                SELECT u.*, l.name as location_name, p.title as position_title
                FROM users u
                LEFT JOIN company_locations l ON u.location_id = l.id
                LEFT JOIN job_positions p ON u.position_id = p.id
                WHERE LOWER(u.email) = ? AND u.password = ?
            `, [email, password]);
            if (!userRow) return res.status(401).json({ error: 'Неверный email или пароль' });
            const interests = await db.all(`SELECT i.* FROM interests i JOIN user_interests ui ON i.id = ui.interest_id WHERE ui.user_id = ?`, [userRow.id]);
            const { password: _pw, ...user } = userRow;
            res.json({ user: { ...user, interests } });
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    return router;
};
