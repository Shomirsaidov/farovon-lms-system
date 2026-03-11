const express = require('express');
const { uploadToCloudinary, detectType } = require('../utils/cloudinaryUtils');
const path = require('path');

module.exports = (db, upload, cloudinary) => {
    const router = express.Router();

    router.post('/login', async (req, res) => {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email и пароль обязательны' });
        try {
            const admin = await db.get('SELECT * FROM admins WHERE email = ? AND password = ?', [email, password]);
            if (!admin) return res.status(401).json({ error: 'Неверные учётные данные' });
            const { password: _pw, ...adminData } = admin;
            res.json({ admin: adminData });
        } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
    });
    
    // ── Admin Marketplace CRUD ────────────────────────────────
    
    router.get('/marketplace/products', async (req, res) => {
        try {
            const products = await db.all('SELECT * FROM marketplace_products ORDER BY created_at DESC');
            res.json(products);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });
    
    router.post('/marketplace/products', upload.single('image'), async (req, res) => {
        const { title, description, price, stock_count } = req.body;
        if (!title || !price) return res.status(400).json({ error: 'Title and price are required' });
    
        try {
            let imageUrl = '';
            if (req.file) {
                const result = await uploadToCloudinary(req.file.buffer, { folder: 'marketplace' });
                imageUrl = result.secure_url;
            }
    
            const result = await db.run(`
                INSERT INTO marketplace_products (title, description, price, image_url, stock_count)
                VALUES (?, ?, ?, ?, ?)
            `, [title, description, price, imageUrl, stock_count || 10]);
    
            const product = await db.get('SELECT * FROM marketplace_products WHERE id = ?', [result.lastID]);
            res.json({ success: true, product });
        } catch (e) {
            console.error('Marketplace upload error:', e);
            res.status(500).json({ error: e.message });
        }
    });
    
    router.delete('/marketplace/products/:id', async (req, res) => {
        try {
            await db.run('DELETE FROM marketplace_products WHERE id = ?', [req.params.id]);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    });
    
    // ── Courses CRUD ──────────────────────────────────────────
    
    router.get('/courses', async (req, res) => {
        const courses = await db.all('SELECT * FROM courses ORDER BY created_at DESC');
        for (const c of courses) {
            c.lesson_count = (await db.get('SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [c.id])).cnt;
            c.material_count = (await db.get('SELECT COUNT(*) as cnt FROM course_materials WHERE course_id = ?', [c.id])).cnt;
        }
        res.json(courses);
    });
    
    router.post('/courses', upload.single('cover'), async (req, res) => {
        const { title, description, category } = req.body;
        if (!title) return res.status(400).json({ error: 'Title is required' });
    
        let cover_url = null;
        let cover_public_id = null;
    
        try {
            if (req.file) {
                const ext = path.extname(req.file.originalname).toLowerCase();
                const cleanBase = path.basename(req.file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
                const result = await uploadToCloudinary(req.file.buffer, {
                    resource_type: 'image',
                    public_id: `farovon/courses/covers/${cleanBase}_${Date.now()}`,
                    overwrite: false,
                });
                cover_url = result.secure_url;
                cover_public_id = result.public_id;
            }
    
            const result = await db.run(
                'INSERT INTO courses (title, description, category, cover_url, cover_public_id) VALUES (?, ?, ?, ?, ?)',
                [title, description || null, category || null, cover_url, cover_public_id]
            );
            const course = await db.get('SELECT * FROM courses WHERE id = ?', [result.lastID]);
            res.status(201).json({ course });
        } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
    });
    
    router.put('/courses/:id', upload.single('cover'), async (req, res) => {
        const { title, description, category } = req.body;
        const existing = await db.get('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        if (!existing) return res.status(404).json({ error: 'Not found' });
    
        let cover_url = existing.cover_url;
        let cover_public_id = existing.cover_public_id;
    
        try {
            if (req.file) {
                if (cover_public_id) await cloudinary.uploader.destroy(cover_public_id, { resource_type: 'image' }).catch(() => { });
                const ext = path.extname(req.file.originalname).toLowerCase();
                const cleanBase = path.basename(req.file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
                const result = await uploadToCloudinary(req.file.buffer, {
                    resource_type: 'image',
                    public_id: `farovon/courses/covers/${cleanBase}_${Date.now()}`,
                    overwrite: false,
                });
                cover_url = result.secure_url;
                cover_public_id = result.public_id;
            }
            await db.run(
                'UPDATE courses SET title = ?, description = ?, category = ?, cover_url = ?, cover_public_id = ? WHERE id = ?',
                [title || existing.title, description ?? existing.description, category ?? existing.category, cover_url, cover_public_id, req.params.id]
            );
            const course = await db.get('SELECT * FROM courses WHERE id = ?', [req.params.id]);
            res.json({ course });
        } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
    });
    
    router.delete('/courses/:id', async (req, res) => {
        const course = await db.get('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        if (!course) return res.status(404).json({ error: 'Not found' });
        if (course.cover_public_id) await cloudinary.uploader.destroy(course.cover_public_id, { resource_type: 'image' }).catch(() => { });
        await db.run('DELETE FROM courses WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    });
    
    // ── Lessons CRUD ──────────────────────────────────────────
    
    router.get('/courses/:courseId/lessons', async (req, res) => {
        const lessons = await db.all('SELECT * FROM lessons WHERE course_id = ? ORDER BY display_order, id', [req.params.courseId]);
        for (const l of lessons) {
            l.material_count = (await db.get('SELECT COUNT(*) as cnt FROM course_materials WHERE lesson_id = ?', [l.id])).cnt;
        }
        res.json(lessons);
    });
    
    router.post('/courses/:courseId/lessons', async (req, res) => {
        const { title, display_order } = req.body;
        if (!title) return res.status(400).json({ error: 'Title is required' });
        const result = await db.run(
            'INSERT INTO lessons (course_id, title, display_order) VALUES (?, ?, ?)',
            [req.params.courseId, title, display_order ?? 0]
        );
        const lesson = await db.get('SELECT * FROM lessons WHERE id = ?', [result.lastID]);
        res.status(201).json({ lesson });
    });
    
    router.put('/lessons/:id', async (req, res) => {
        const { title, display_order } = req.body;
        await db.run('UPDATE lessons SET title = ?, display_order = ? WHERE id = ?', [title, display_order ?? 0, req.params.id]);
        const lesson = await db.get('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
        res.json({ lesson });
    });
    
    router.delete('/lessons/:id', async (req, res) => {
        await db.run('DELETE FROM lessons WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    });
    
    // ── Materials ─────────────────────────────────────────────
    
    router.get('/materials', async (req, res) => {
        const { course_id } = req.query;
        const where = course_id ? 'WHERE m.course_id = ?' : '';
        const params = course_id ? [course_id] : [];
        const rows = await db.all(`
            SELECT m.*, c.title as course_title, l.title as lesson_title,
                   aj.status as ai_status, aj.error as ai_error
            FROM course_materials m
            LEFT JOIN courses c ON m.course_id = c.id
            LEFT JOIN lessons l ON m.lesson_id = l.id
            LEFT JOIN ai_jobs aj ON aj.material_id = m.id
            ${where} ORDER BY m.created_at DESC
        `, params);
        res.json(rows);
    });
    
    router.get('/materials/:id/chunks', async (req, res) => {
        try {
            const material = await db.get('SELECT * FROM course_materials WHERE id = ?', [req.params.id]);
            if (!material) return res.status(404).json({ error: 'Material not found' });
    
            const chunks = await db.all('SELECT * FROM ai_material_chunks WHERE material_id = ? ORDER BY chunk_index ASC', [req.params.id]);
            res.json({ material, chunks });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    router.post('/materials/upload', upload.single('file'), async (req, res) => {
        const { title, description, course_id, lesson_id, link_url } = req.body;
        if (!title) return res.status(400).json({ error: 'Title is required' });
    
        try {
            let cdn_url = null, cloudinary_public_id = null, resource_type = null, file_format = null, file_size = null;
            let type = 'file';
            let originalExt = '';
    
            if (link_url) {
                type = 'link';
                cdn_url = link_url;
            } else if (req.file) {
                type = detectType(req.file.mimetype, req.file.originalname);
                originalExt = path.extname(req.file.originalname).toLowerCase();
                const baseName = path.basename(req.file.originalname, originalExt);
                const cleanBase = baseName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
                const folder = `farovon/materials/${type}s`;
                const isRaw = !['video', 'image'].includes(type);
                const publicId = isRaw
                    ? `${folder}/${cleanBase}_${Date.now()}${originalExt}`
                    : `${folder}/${cleanBase}_${Date.now()}`;
    
                const result = await uploadToCloudinary(req.file.buffer, {
                    resource_type: 'auto',
                    public_id: publicId,
                    overwrite: false,
                });
                cdn_url = result.secure_url;
                cloudinary_public_id = result.public_id;
                resource_type = result.resource_type;
                file_format = result.format;
                file_size = result.bytes;
            } else {
                return res.status(400).json({ error: 'Either a file or link_url is required' });
            }
    
            const dbResult = await db.run(`
                INSERT INTO course_materials (course_id, lesson_id, type, title, description, cdn_url, cloudinary_public_id, resource_type, file_format, file_size, display_order)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            `, [course_id || null, lesson_id || null, type, title, description || null, cdn_url, cloudinary_public_id, resource_type, file_format, file_size]);
    
            const materialId = dbResult.lastID;
    
            // Schedule AI processing if docx file
            if (originalExt === '.docx') {
                await db.run('INSERT INTO ai_jobs (material_id, status) VALUES (?, ?)', [materialId, 'pending']);
            }
    
            const material = await db.get('SELECT * FROM course_materials WHERE id = ?', [materialId]);
            res.status(201).json({ material });
        } catch (err) { console.error('Upload error:', err); res.status(500).json({ error: err.message || 'Upload failed' }); }
    });

    router.delete('/materials/:id', async (req, res) => {
        const material = await db.get('SELECT * FROM course_materials WHERE id = ?', [req.params.id]);
        if (!material) return res.status(404).json({ error: 'Not found' });
        if (material.cloudinary_public_id) {
            await cloudinary.uploader.destroy(material.cloudinary_public_id, { resource_type: material.resource_type || 'raw' }).catch(() => { });
        }
        await db.run('DELETE FROM course_materials WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    });

    return router;
};
