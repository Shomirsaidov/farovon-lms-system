const express = require('express');

module.exports = (db) => {
    const router = express.Router();

    router.get('/marketplace/products', async (req, res) => {
        try {
            const products = await db.all('SELECT * FROM marketplace_products WHERE stock_count > 0 ORDER BY created_at DESC');
            res.json(products);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.get('/marketplace/products/:id', async (req, res) => {
        try {
            const product = await db.get('SELECT * FROM marketplace_products WHERE id = ?', [req.params.id]);
            if (!product) return res.status(404).json({ error: 'Product not found' });
            res.json(product);
        } catch (e) { res.status(500).json({ error: e.message }); }
    });

    router.post('/marketplace/purchase', async (req, res) => {
        const { user_id, product_id } = req.body;
        if (!user_id || !product_id) return res.status(400).json({ error: 'Missing fields' });
    
        try {
            await db.run('BEGIN TRANSACTION');
    
            const user = await db.get('SELECT coins FROM users WHERE id = ?', [user_id]);
            const product = await db.get('SELECT * FROM marketplace_products WHERE id = ?', [product_id]);
    
            if (!user) {
                await db.run('ROLLBACK');
                return res.status(404).json({ error: 'User not found' });
            }
            if (!product) {
                await db.run('ROLLBACK');
                return res.status(404).json({ error: 'Product not found' });
            }
            if (product.stock_count <= 0) {
                await db.run('ROLLBACK');
                return res.status(400).json({ error: 'Product out of stock' });
            }
            if (user.coins < product.price) {
                await db.run('ROLLBACK');
                return res.status(400).json({ error: 'Insufficient coins' });
            }
    
            // Deduct coins
            await db.run('UPDATE users SET coins = coins - ? WHERE id = ?', [product.price, user_id]);
    
            // Reduce stock
            await db.run('UPDATE marketplace_products SET stock_count = stock_count - 1 WHERE id = ?', [product_id]);
    
            // Record purchase
            await db.run(`
                INSERT INTO user_purchases (user_id, product_id, coins_spent)
                VALUES (?, ?, ?)
            `, [user_id, product_id, product.price]);
    
            await db.run('COMMIT');
    
            const updatedUser = await db.get('SELECT coins FROM users WHERE id = ?', [user_id]);
            res.json({ success: true, new_balance: updatedUser.coins });
        } catch (e) {
            if (db) await db.run('ROLLBACK').catch(() => { });
            res.status(500).json({ error: e.message });
        }
    });

    return router;
};
