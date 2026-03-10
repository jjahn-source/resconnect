const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/residents
router.get('/', (req, res) => {
    const { hall, community, neighborhood, status } = req.query;
    let query = 'SELECT * FROM residents WHERE 1=1';
    const params = [];

    if (hall) { query += ' AND hall = ?'; params.push(hall); }
    if (community) { query += ' AND community = ?'; params.push(community); }
    if (neighborhood) { query += ' AND neighborhood = ?'; params.push(neighborhood); }
    if (status) { query += ' AND status = ?'; params.push(status); }

    query += ' ORDER BY hall, room_number';
    res.json(db.prepare(query).all(...params));
});

// GET /api/residents/:id
router.get('/:id', (req, res) => {
    const resident = db.prepare('SELECT * FROM residents WHERE id = ?').get(req.params.id);
    if (!resident) return res.status(404).json({ error: 'Resident not found.' });
    res.json(resident);
});

// POST /api/residents
router.post('/', (req, res) => {
    const { name, email, room_number, hall, community, neighborhood, phone, move_in_date } = req.body;
    if (!name || !room_number || !hall || !community || !neighborhood) {
        return res.status(400).json({ error: 'Name, room, hall, community, and neighborhood are required.' });
    }

    const result = db.prepare(`
    INSERT INTO residents (name, email, room_number, hall, community, neighborhood, phone, move_in_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, email || '', room_number, hall, community, neighborhood, phone || '', move_in_date || '');

    res.status(201).json(db.prepare('SELECT * FROM residents WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/residents/:id
router.put('/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM residents WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Resident not found.' });

    const { name, email, room_number, hall, community, neighborhood, phone, move_in_date, status } = req.body;
    db.prepare(`
    UPDATE residents SET name=?, email=?, room_number=?, hall=?, community=?, neighborhood=?, phone=?, move_in_date=?, status=? WHERE id=?
  `).run(
        name || existing.name, email ?? existing.email, room_number || existing.room_number,
        hall || existing.hall, community || existing.community, neighborhood || existing.neighborhood,
        phone ?? existing.phone, move_in_date ?? existing.move_in_date, status || existing.status, req.params.id
    );

    res.json(db.prepare('SELECT * FROM residents WHERE id = ?').get(req.params.id));
});

// DELETE /api/residents/:id
router.delete('/:id', (req, res) => {
    const result = db.prepare('DELETE FROM residents WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Resident not found.' });
    res.json({ message: 'Resident deleted.' });
});

module.exports = router;
