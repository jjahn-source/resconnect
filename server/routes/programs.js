const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/programs — list all programs (optionally filter by user)
router.get('/', (req, res) => {
    const { user_id, community, status } = req.query;
    let query = 'SELECT p.*, u.full_name as owner_name FROM programs p LEFT JOIN users u ON p.user_id = u.id WHERE 1=1';
    const params = [];

    if (user_id) { query += ' AND p.user_id = ?'; params.push(user_id); }
    if (community) { query += ' AND p.community = ?'; params.push(community); }
    if (status) { query += ' AND p.status = ?'; params.push(status); }

    query += ' ORDER BY p.date ASC';
    const programs = db.prepare(query).all(...params);
    res.json(programs);
});

// GET /api/programs/:id
router.get('/:id', (req, res) => {
    const program = db.prepare('SELECT p.*, u.full_name as owner_name FROM programs p LEFT JOIN users u ON p.user_id = u.id WHERE p.id = ?').get(req.params.id);
    if (!program) return res.status(404).json({ error: 'Program not found.' });
    res.json(program);
});

// POST /api/programs
router.post('/', (req, res) => {
    const { type, programming_type, name, date, time_start, time_end, community, budget, description } = req.body;

    if (!programming_type || !name || !date || !time_start || !time_end || !community) {
        return res.status(400).json({ error: 'Missing required fields.' });
    }

    const result = db.prepare(`
    INSERT INTO programs (user_id, type, programming_type, name, date, time_start, time_end, community, budget, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, type || 'CPP', programming_type, name, date, time_start, time_end, community, budget || 0, description || '');

    const program = db.prepare('SELECT * FROM programs WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(program);
});

// PUT /api/programs/:id
router.put('/:id', (req, res) => {
    const { type, programming_type, name, date, time_start, time_end, community, status, budget, description } = req.body;

    const existing = db.prepare('SELECT * FROM programs WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Program not found.' });

    db.prepare(`
    UPDATE programs SET type=?, programming_type=?, name=?, date=?, time_start=?, time_end=?, community=?, status=?, budget=?, description=?
    WHERE id=?
  `).run(
        type || existing.type, programming_type || existing.programming_type, name || existing.name,
        date || existing.date, time_start || existing.time_start, time_end || existing.time_end,
        community || existing.community, status || existing.status, budget ?? existing.budget,
        description ?? existing.description, req.params.id
    );

    const updated = db.prepare('SELECT * FROM programs WHERE id = ?').get(req.params.id);
    res.json(updated);
});

// DELETE /api/programs/:id
router.delete('/:id', (req, res) => {
    const result = db.prepare('DELETE FROM programs WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Program not found.' });
    res.json({ message: 'Program deleted.' });
});

module.exports = router;
