const express = require('express');
const { uploadToCloudinary } = require('../utils/cloudinaryUtils');

module.exports = (db, upload) => {
    const router = express.Router();

    router.get('/profile/:id', async (req, res) => {
        const user = await db.get(`SELECT u.*, l.name as location_name, p.title as position_title FROM users u LEFT JOIN company_locations l ON u.location_id = l.id LEFT JOIN job_positions p ON u.position_id = p.id WHERE u.id = ?`, [req.params.id]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const interests = await db.all(`SELECT i.* FROM interests i JOIN user_interests ui ON i.id = ui.interest_id WHERE ui.user_id = ?`, [req.params.id]);
        res.json({ ...user, interests });
    });

    router.get('/users/:id/full', async (req, res) => {
        try {
            const user = await db.get(`
                SELECT u.*, l.name as location_name, p.title as position_title
                FROM users u
                LEFT JOIN company_locations l ON u.location_id = l.id
                LEFT JOIN job_positions p ON u.position_id = p.id
                WHERE u.id = ?
            `, [req.params.id]);
            if (!user) return res.status(404).json({ error: 'User not found' });
    
            // Strip password
            const { password: _pw, ...safeUser } = user;
    
            const interests = await db.all(`SELECT i.* FROM interests i JOIN user_interests ui ON i.id = ui.interest_id WHERE ui.user_id = ?`, [req.params.id]);
            const posts = await db.all(`
                SELECT p.*, 
                    (SELECT COUNT(*) FROM post_tags pt WHERE pt.post_id = p.id) as tag_count
                FROM posts p WHERE p.user_id = ? ORDER BY p.created_at DESC
            `, [req.params.id]);
    
            // Attach tags to each post
            for (const post of posts) {
                post.tags = (await db.all('SELECT name FROM post_tags WHERE post_id = ?', [post.id])).map(t => t.name);
            }
    
            const certificates = await db.all(`
                SELECT uc.*, c.title as course_title, c.cover_url as course_cover
                FROM user_certificates uc
                JOIN courses c ON uc.course_id = c.id
                WHERE uc.user_id = ?
                ORDER BY uc.issue_date DESC
            `, [req.params.id]);
    
            const postCount = posts.length;
            const totalLikes = posts.reduce((sum, p) => sum + (p.likes_count || 0), 0);
    
            res.json({ ...safeUser, interests, posts, certificates, postCount, totalLikes });
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    router.put('/users/:id/interests', async (req, res) => {
        const { interest_ids } = req.body;
        if (!Array.isArray(interest_ids)) return res.status(400).json({ error: 'interest_ids must be an array' });
        try {
            await db.run('DELETE FROM user_interests WHERE user_id = ?', [req.params.id]);
            for (const id of interest_ids) await db.run('INSERT INTO user_interests (user_id, interest_id) VALUES (?, ?)', [req.params.id, id]);
            const interests = await db.all(`SELECT i.* FROM interests i JOIN user_interests ui ON i.id = ui.interest_id WHERE ui.user_id = ?`, [req.params.id]);
            res.json({ interests });
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    router.post('/users/:id/progress', async (req, res) => {
        try {
            const userId = req.params.id;
            const { courseId, lessonId, coins } = req.body;
    
            if (coins) {
                await db.run('UPDATE users SET coins = COALESCE(coins, 0) + ? WHERE id = ?', [coins, userId]);
            }
    
            if (courseId && lessonId) {
                await db.run(`
                    INSERT INTO lesson_progress (user_id, course_id, lesson_id, status) 
                    VALUES (?, ?, ?, 'completed')
                    ON CONFLICT(user_id, lesson_id) DO UPDATE SET status = 'completed', last_interaction = CURRENT_TIMESTAMP
                `, [userId, courseId, lessonId]);
    
                // Check if course is fully completed to award certificate
                const totalLessons = await db.get('SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [courseId]);
                const completedLessons = await db.get('SELECT COUNT(*) as cnt FROM lesson_progress WHERE user_id = ? AND course_id = ? AND status = "completed"', [userId, courseId]);
    
                if (totalLessons && completedLessons && totalLessons.cnt > 0 && totalLessons.cnt === completedLessons.cnt) {
                    const crypto = require('crypto');
                    const certHash = crypto.randomBytes(8).toString('hex').toUpperCase();
                    await db.run(`
                        INSERT INTO user_certificates (user_id, course_id, certificate_hash)
                        VALUES (?, ?, ?)
                        ON CONFLICT(user_id, course_id) DO NOTHING
                    `, [userId, courseId, certHash]);
                }
            }
    
            const userCoins = await db.get('SELECT coins FROM users WHERE id = ?', [userId]);
            res.json({ success: true, coins: userCoins ? userCoins.coins : 0 });
        } catch (e) {
            console.error(e);
            res.status(500).json({ error: 'Failed to update progress' });
        }
    });

    router.get('/users/:id/resume_course', async (req, res) => {
        try {
            const userId = req.params.id;
    
            // 1. Find last interacted unfinished course
            let resumeCourse = await db.get(`
                SELECT c.id, c.title, MAX(lp.last_interaction) as last_time
                FROM courses c
                JOIN lesson_progress lp ON c.id = lp.course_id
                WHERE lp.user_id = ? AND c.id NOT IN (
                    SELECT course_id FROM user_certificates WHERE user_id = ?
                )
                GROUP BY c.id
                ORDER BY last_time DESC
                LIMIT 1
            `, [userId, userId]);
    
            // 2. Fallback to any unfinished course
            if (!resumeCourse) {
                resumeCourse = await db.get(`
                    SELECT id, title FROM courses
                    WHERE id NOT IN (
                        SELECT course_id FROM user_certificates WHERE user_id = ?
                    )
                    ORDER BY created_at ASC
                    LIMIT 1
                `, [userId]);
            }
    
            if (!resumeCourse) return res.json(null); // all courses finished or no courses
    
            const courseId = resumeCourse.id;
    
            const totalLessons = (await db.get('SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [courseId])).cnt;
            const completedLessons = (await db.get('SELECT COUNT(*) as cnt FROM lesson_progress WHERE user_id = ? AND course_id = ? AND status = "completed"', [userId, courseId])).cnt;
    
            const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
            const remainingMinutes = Math.max(0, (totalLessons - completedLessons) * 10);
    
            res.json({
                course_id: courseId,
                title: resumeCourse.title,
                progress_percent: progressPercent,
                remaining_minutes: remainingMinutes
            });
        } catch (e) {
            console.error(e);
            res.status(500).json({ error: 'Failed' });
        }
    });

    router.get('/users/:id/certificates', async (req, res) => {
        try {
            const certs = await db.all(`
                SELECT uc.*, c.title as course_title, c.cover_url as course_cover
                FROM user_certificates uc
                JOIN courses c ON uc.course_id = c.id
                WHERE uc.user_id = ?
                ORDER BY uc.issue_date DESC
            `, [req.params.id]);
            res.json(certs);
        } catch (e) {
            console.error(e);
            res.status(500).json({ error: 'Failed to fetch certificates' });
        }
    });

    router.post('/users/:id/avatar', upload.single('avatar'), async (req, res) => {
        try {
            const user = await db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
            if (!user) return res.status(404).json({ error: 'User not found' });
    
            if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
            // Delete old avatar from Cloudinary if exists
            if (user.avatar_public_id) {
                const { v2: cloudinary } = require('cloudinary');
                await cloudinary.uploader.destroy(user.avatar_public_id).catch(() => { });
            }
    
            const result = await uploadToCloudinary(req.file.buffer, {
                resource_type: 'image',
                public_id: `farovon/users/avatars/avatar_${req.params.id}_${Date.now()}`,
            });
    
            await db.run(
                'UPDATE users SET avatar_url = ?, avatar_public_id = ? WHERE id = ?',
                [result.secure_url, result.public_id, req.params.id]
            );
    
            res.json({ avatar_url: result.secure_url });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    });

    return router;
};
