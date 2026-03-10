const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/surveys
router.get('/', (req, res) => {
    const { user_id, status } = req.query;
    let query = 'SELECT s.*, u.full_name as created_by FROM surveys s LEFT JOIN users u ON s.user_id = u.id WHERE 1=1';
    const params = [];

    if (user_id) { query += ' AND s.user_id = ?'; params.push(user_id); }
    if (status) { query += ' AND s.status = ?'; params.push(status); }

    query += ' ORDER BY s.created_at DESC';
    const surveys = db.prepare(query).all(...params);
    // Parse questions JSON
    surveys.forEach(s => {
        try { s.questions = JSON.parse(s.questions); } catch { s.questions = []; }
    });
    res.json(surveys);
});

// GET /api/surveys/:id
router.get('/:id', (req, res) => {
    const survey = db.prepare('SELECT s.*, u.full_name as created_by FROM surveys s LEFT JOIN users u ON s.user_id = u.id WHERE s.id = ?').get(req.params.id);
    if (!survey) return res.status(404).json({ error: 'Survey not found.' });
    try { survey.questions = JSON.parse(survey.questions); } catch { survey.questions = []; }
    res.json(survey);
});

// POST /api/surveys
router.post('/', (req, res) => {
    const { title, description, target_hall, questions } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required.' });

    const result = db.prepare(`
    INSERT INTO surveys (user_id, title, description, target_hall, questions)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.user.id, title, description || '', target_hall || 'All', JSON.stringify(questions || []));

    const survey = db.prepare('SELECT * FROM surveys WHERE id = ?').get(result.lastInsertRowid);
    try { survey.questions = JSON.parse(survey.questions); } catch { survey.questions = []; }
    res.status(201).json(survey);
});

// PUT /api/surveys/:id
router.put('/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM surveys WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Survey not found.' });

    const { title, description, target_hall, status, questions } = req.body;
    db.prepare(`
    UPDATE surveys SET title=?, description=?, target_hall=?, status=?, questions=? WHERE id=?
  `).run(
        title || existing.title, description ?? existing.description,
        target_hall || existing.target_hall, status || existing.status,
        questions ? JSON.stringify(questions) : existing.questions, req.params.id
    );

    const survey = db.prepare('SELECT * FROM surveys WHERE id = ?').get(req.params.id);
    try { survey.questions = JSON.parse(survey.questions); } catch { survey.questions = []; }
    res.json(survey);
});

module.exports = router;
