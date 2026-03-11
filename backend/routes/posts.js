const express = require('express');
const { uploadToCloudinary } = require('../utils/cloudinaryUtils');

module.exports = (db, upload) => {
    const router = express.Router();

    router.get('/posts', async (req, res) => {
        const userId = req.query.user_id;
        try {
            const posts = await db.all(`
                SELECT p.*,
                    COALESCE(u.full_name, p.author_name, 'Сотрудник ФАРОВОН') as author_name,
                    COALESCE(u.registration_role, p.author_role) as author_role,
                    u.avatar_url as author_avatar_url
                FROM posts p
                LEFT JOIN users u ON p.user_id = u.id
                ORDER BY p.created_at DESC
            `);
            for (const post of posts) {
                post.tags = (await db.all('SELECT name FROM post_tags WHERE post_id = ?', [post.id])).map(t => t.name);
                if (userId) {
                    const liked = await db.get('SELECT 1 FROM post_likes WHERE user_id = ? AND post_id = ?', [userId, post.id]);
                    post.is_liked = !!liked;
                }
            }
            res.json(posts);
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    router.get('/posts/:id', async (req, res) => {
        const userId = req.query.user_id;
        try {
            const post = await db.get(`
                SELECT p.*,
                    COALESCE(u.full_name, p.author_name, 'Сотрудник ФАРОВОН') as author_name,
                    COALESCE(u.registration_role, p.author_role) as author_role,
                    COALESCE(u.id, p.user_id) as author_id,
                    u.avatar_url as author_avatar_url
                FROM posts p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.id = ?
            `, [req.params.id]);
            if (!post) return res.status(404).json({ error: 'Post not found' });
            post.tags = (await db.all('SELECT name FROM post_tags WHERE post_id = ?', [post.id])).map(t => t.name);
            if (userId) {
                const liked = await db.get('SELECT 1 FROM post_likes WHERE user_id = ? AND post_id = ?', [userId, post.id]);
                post.is_liked = !!liked;
            }
            res.json(post);
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    router.post('/posts', upload.single('banner'), async (req, res) => {
        const { user_id, title, content_json, tags } = req.body;
        if (!user_id || !title || !content_json) return res.status(400).json({ error: 'Missing required fields' });
    
        let banner_url = null;
        let banner_public_id = null;
    
        try {
            // Fetch author info at creation time to denormalize into the post
            const author = await db.get('SELECT full_name, registration_role FROM users WHERE id = ?', [user_id]);
            const author_name = author?.full_name || null;
            const author_role = author?.registration_role || null;
    
            if (req.file) {
                const result = await uploadToCloudinary(req.file.buffer, {
                    resource_type: 'image',
                    public_id: `farovon/posts/banners/banner_${Date.now()}`,
                });
                banner_url = result.secure_url;
                banner_public_id = result.public_id;
            }
    
            const result = await db.run(`
                INSERT INTO posts (user_id, author_name, author_role, title, content_json, banner_url, banner_public_id)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [user_id, author_name, author_role, title, content_json, banner_url, banner_public_id]);
    
            const postId = result.lastID;
    
            if (tags) {
                const tagList = Array.isArray(tags) ? tags : JSON.parse(tags);
                for (const tagName of tagList) {
                    if (tagName.trim()) await db.run('INSERT INTO post_tags (name, post_id) VALUES (?, ?)', [tagName.trim(), postId]);
                }
            }
    
            const post = await db.get('SELECT * FROM posts WHERE id = ?', [postId]);
            // Attach stored author info for immediate use
            post.author_name = author_name;
            post.author_role = author_role;
            res.status(201).json(post);
        } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
    });

    router.post('/posts/:id/like', async (req, res) => {
        const { user_id } = req.body;
        const post_id = req.params.id;
        try {
            const existing = await db.get('SELECT 1 FROM post_likes WHERE user_id = ? AND post_id = ?', [user_id, post_id]);
            if (existing) {
                await db.run('DELETE FROM post_likes WHERE user_id = ? AND post_id = ?', [user_id, post_id]);
                await db.run('UPDATE posts SET likes_count = likes_count - 1 WHERE id = ?', [post_id]);
                res.json({ liked: false });
            } else {
                await db.run('INSERT INTO post_likes (user_id, post_id) VALUES (?, ?)', [user_id, post_id]);
                await db.run('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?', [post_id]);
                res.json({ liked: true });
            }
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    router.get('/posts/:id/comments', async (req, res) => {
        try {
            const comments = await db.all(`
                SELECT c.*, u.full_name as author_name, u.avatar_url as author_avatar_url
                FROM post_comments c
                LEFT JOIN users u ON c.user_id = u.id
                WHERE c.post_id = ?
                ORDER BY c.created_at ASC
            `, [req.params.id]);
            res.json(comments);
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    router.post('/posts/:id/comment', async (req, res) => {
        const { user_id, content } = req.body;
        const post_id = req.params.id;
        try {
            await db.run('INSERT INTO post_comments (user_id, post_id, content) VALUES (?, ?, ?)', [user_id, post_id, content]);
            await db.run('UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?', [post_id]);
            res.status(201).json({ success: true });
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });

    return router;
};
