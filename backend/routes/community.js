const express = require('express');

module.exports = (db) => {
    const router = express.Router();

    router.get('/community/topics', async (req, res) => {
        try {
            const topics = await db.all('SELECT * FROM community_topics');
            res.json(topics);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.get('/community/questions', async (req, res) => {
        try {
            const { topic_id } = req.query;
            let query = `
                SELECT q.*, u.full_name as author_name, u.avatar_url as author_avatar, t.name as topic_name
                FROM community_questions q
                JOIN users u ON q.user_id = u.id
                JOIN community_topics t ON q.topic_id = t.id
            `;
            const params = [];
            if (topic_id) {
                query += ' WHERE q.topic_id = ?';
                params.push(topic_id);
            }
            query += ' ORDER BY q.created_at DESC';
            const questions = await db.all(query, params);
            res.json(questions);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.get('/community/questions/:id', async (req, res) => {
        try {
            const qId = req.params.id;
            const question = await db.get(`
                SELECT q.*, u.full_name as author_name, u.avatar_url as author_avatar, t.name as topic_name
                FROM community_questions q
                JOIN users u ON q.user_id = u.id
                JOIN community_topics t ON q.topic_id = t.id
                WHERE q.id = ?
            `, [qId]);
    
            if (!question) return res.status(404).json({ error: 'Not found' });
    
            const answers = await db.all(`
                SELECT a.*, u.full_name as author_name, u.avatar_url as author_avatar
                FROM community_answers a
                JOIN users u ON a.user_id = u.id
                WHERE a.question_id = ?
                ORDER BY a.upvotes DESC, a.created_at ASC
            `, [qId]);
    
            res.json({ question, answers });
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.post('/community/questions', async (req, res) => {
        try {
            const { user_id, topic_id, title, content } = req.body;
            if (!user_id || !topic_id || !title || !content) return res.status(400).json({ error: 'Missing fields' });
            const result = await db.run(`
                INSERT INTO community_questions (user_id, topic_id, title, content)
                VALUES (?, ?, ?, ?)
            `, [user_id, topic_id, title, content]);
    
            const question = await db.get('SELECT * FROM community_questions WHERE id = ?', [result.lastID]);
            res.json(question);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.post('/community/questions/:id/answers', async (req, res) => {
        try {
            const qId = req.params.id;
            const { user_id, content, parent_id } = req.body;
            if (!user_id || !content) return res.status(400).json({ error: 'Missing fields' });
    
            const result = await db.run(`
                INSERT INTO community_answers (question_id, user_id, parent_id, content)
                VALUES (?, ?, ?, ?)
            `, [qId, user_id, parent_id || null, content]);
    
            await db.run('UPDATE community_questions SET answers_count = answers_count + 1 WHERE id = ?', [qId]);
    
            const answer = await db.get(`
                SELECT a.*, u.full_name as author_name, u.avatar_url as author_avatar
                FROM community_answers a
                JOIN users u ON a.user_id = u.id
                WHERE a.id = ?
            `, [result.lastID]);
    
            res.json(answer);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.post('/community/vote', async (req, res) => {
        try {
            const { user_id, target_type, target_id, vote } = req.body; // vote is 1 for upvote, -1 for downvote
            if (!user_id || !target_type || !target_id || !vote) return res.status(400).json({ error: 'Missing fields' });
    
            const currentVote = await db.get(`
                SELECT vote FROM community_votes
                WHERE user_id = ? AND target_type = ? AND target_id = ?
            `, [user_id, target_type, target_id]);
    
            let voteDiff = 0;
            if (currentVote) {
                if (currentVote.vote === vote) {
                    // Undoing vote
                    await db.run(`DELETE FROM community_votes WHERE user_id = ? AND target_type = ? AND target_id = ?`, [user_id, target_type, target_id]);
                    voteDiff = -vote;
                } else {
                    // Changing vote
                    await db.run(`UPDATE community_votes SET vote = ? WHERE user_id = ? AND target_type = ? AND target_id = ?`, [vote, user_id, target_type, target_id]);
                    voteDiff = vote * 2;
                }
            } else {
                // New vote
                await db.run(`INSERT INTO community_votes (user_id, target_type, target_id, vote) VALUES (?, ?, ?, ?)`, [user_id, target_type, target_id, vote]);
                voteDiff = vote;
            }
    
            const table = target_type === 'question' ? 'community_questions' : 'community_answers';
            await db.run(`UPDATE ${table} SET upvotes = upvotes + ? WHERE id = ?`, [voteDiff, target_id]);
            const updated = await db.get(`SELECT upvotes FROM ${table} WHERE id = ?`, [target_id]);
    
            res.json({ success: true, new_upvotes: updated.upvotes, current_vote: (currentVote && currentVote.vote === vote) ? 0 : vote });
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    return router;
};
