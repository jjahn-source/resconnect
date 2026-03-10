const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/evaluations
router.get('/', (req, res) => {
    const { user_id, type, status } = req.query;
    let query = 'SELECT e.*, u.full_name as author_name FROM evaluations e LEFT JOIN users u ON e.user_id = u.id WHERE 1=1';
    const params = [];

    if (user_id) { query += ' AND e.user_id = ?'; params.push(user_id); }
    if (type) { query += ' AND e.type = ?'; params.push(type); }
    if (status) { query += ' AND e.status = ?'; params.push(status); }

    query += ' ORDER BY e.due_date ASC';
    res.json(db.prepare(query).all(...params));
});

// GET /api/evaluations/:id
router.get('/:id', (req, res) => {
    const evaluation = db.prepare('SELECT e.*, u.full_name as author_name FROM evaluations e LEFT JOIN users u ON e.user_id = u.id WHERE e.id = ?').get(req.params.id);
    if (!evaluation) return res.status(404).json({ error: 'Evaluation not found.' });
    res.json(evaluation);
});

// POST /api/evaluations
router.post('/', (req, res) => {
    const { type, title, due_date, content, rating } = req.body;
    if (!type || !title) return res.status(400).json({ error: 'Type and title are required.' });

    const result = db.prepare(`
    INSERT INTO evaluations (user_id, type, title, due_date, status, content, rating)
    VALUES (?, ?, ?, ?, 'pending', ?, ?)
  `).run(req.user.id, type, title, due_date || null, content || null, rating || null);

    res.status(201).json(db.prepare('SELECT * FROM evaluations WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/evaluations/:id
router.put('/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM evaluations WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Evaluation not found.' });

    const { type, title, due_date, status, content, rating } = req.body;
    db.prepare(`
    UPDATE evaluations SET type=?, title=?, due_date=?, status=?, content=?, rating=? WHERE id=?
  `).run(
        type || existing.type, title || existing.title, due_date ?? existing.due_date,
        status || existing.status, content ?? existing.content, rating ?? existing.rating, req.params.id
    );

    res.json(db.prepare('SELECT * FROM evaluations WHERE id = ?').get(req.params.id));
});

module.exports = router;
