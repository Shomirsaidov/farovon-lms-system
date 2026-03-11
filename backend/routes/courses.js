const express = require('express');

module.exports = (db) => {
    const router = express.Router();

    router.get('/courses', async (req, res) => {
        const courses = await db.all('SELECT * FROM courses ORDER BY created_at DESC');
        for (const c of courses) {
            c.lesson_count = (await db.get('SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [c.id])).cnt;
        }
        res.json(courses);
    });

    router.get('/courses/:id', async (req, res) => {
        const course = await db.get('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        if (!course) return res.status(404).json({ error: 'Course not found' });
    
        const lessons = await db.all('SELECT * FROM lessons WHERE course_id = ? ORDER BY display_order, id', [req.params.id]);
        const userId = req.query.userId;
    
        for (const lesson of lessons) {
            lesson.materials = await db.all('SELECT * FROM course_materials WHERE lesson_id = ? ORDER BY display_order, id', [lesson.id]);
            if (userId) {
                const prog = await db.get('SELECT status FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', [userId, lesson.id]);
                lesson.completed = !!(prog && prog.status === 'completed');
            }
        }
        // Also include unassigned materials (lesson_id IS NULL) for this course
        const unassignedMaterials = await db.all('SELECT * FROM course_materials WHERE course_id = ? AND lesson_id IS NULL ORDER BY display_order, id', [req.params.id]);
        res.json({ ...course, lessons, unassigned_materials: unassignedMaterials });
    });

    router.get('/courses/lesson/:id', async (req, res) => {
        const lesson = await db.get('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
        if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
        lesson.materials = await db.all('SELECT * FROM course_materials WHERE lesson_id = ? ORDER BY display_order', [lesson.id]);
        res.json(lesson);
    });

    return router;
};
