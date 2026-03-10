const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/agreements — grouped by hall with status counts
router.get('/', (req, res) => {
    const { hall, community, neighborhood, status } = req.query;
    let query = 'SELECT * FROM roommate_agreements WHERE 1=1';
    const params = [];

    if (hall) { query += ' AND hall = ?'; params.push(hall); }
    if (community) { query += ' AND community = ?'; params.push(community); }
    if (neighborhood) { query += ' AND neighborhood = ?'; params.push(neighborhood); }
    if (status) { query += ' AND status = ?'; params.push(status); }

    query += ' ORDER BY hall, room_number';
    const agreements = db.prepare(query).all(...params);
    res.json(agreements);
});

// GET /api/agreements/summary — hall-level status counts
router.get('/summary', (req, res) => {
    const { neighborhood } = req.query;
    let query = `
    SELECT
      h.name as hall,
      h.community,
      h.neighborhood,
      h.total_rooms,
      COALESCE(SUM(CASE WHEN ra.status = 'not_started' THEN 1 ELSE 0 END), 0) as not_started,
      COALESCE(SUM(CASE WHEN ra.status = 'saved' THEN 1 ELSE 0 END), 0) as saved_open,
      COALESCE(SUM(CASE WHEN ra.status = 'submitted' THEN 1 ELSE 0 END), 0) as submitted
    FROM halls h
    LEFT JOIN roommate_agreements ra ON h.name = ra.hall
  `;
    const params = [];
    if (neighborhood) {
        query += ' WHERE h.neighborhood = ?';
        params.push(neighborhood);
    }
    query += ' GROUP BY h.name, h.community, h.neighborhood, h.total_rooms ORDER BY h.neighborhood, h.community, h.name';

    const summary = db.prepare(query).all(...params);
    res.json(summary);
});

// GET /api/agreements/:id
router.get('/:id', (req, res) => {
    const agreement = db.prepare('SELECT * FROM roommate_agreements WHERE id = ?').get(req.params.id);
    if (!agreement) return res.status(404).json({ error: 'Agreement not found.' });
    res.json(agreement);
});

// POST /api/agreements
router.post('/', (req, res) => {
    const { room_number, hall, community, neighborhood, resident1_name, resident2_name, quiet_hours, guest_policy, cleanliness, shared_items, notes } = req.body;

    if (!room_number || !hall || !community || !neighborhood) {
        return res.status(400).json({ error: 'Room number, hall, community, and neighborhood are required.' });
    }

    const result = db.prepare(`
    INSERT INTO roommate_agreements (room_number, hall, community, neighborhood, resident1_name, resident2_name, status, quiet_hours, guest_policy, cleanliness, shared_items, notes)
    VALUES (?, ?, ?, ?, ?, ?, 'saved', ?, ?, ?, ?, ?)
  `).run(room_number, hall, community, neighborhood, resident1_name || '', resident2_name || '', quiet_hours || '', guest_policy || '', cleanliness || '', shared_items || '', notes || '');

    const agreement = db.prepare('SELECT * FROM roommate_agreements WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(agreement);
});

// PUT /api/agreements/:id
router.put('/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM roommate_agreements WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Agreement not found.' });

    const { resident1_name, resident2_name, status, quiet_hours, guest_policy, cleanliness, shared_items, notes } = req.body;

    db.prepare(`
    UPDATE roommate_agreements SET resident1_name=?, resident2_name=?, status=?, quiet_hours=?, guest_policy=?, cleanliness=?, shared_items=?, notes=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(
        resident1_name ?? existing.resident1_name, resident2_name ?? existing.resident2_name,
        status || existing.status, quiet_hours ?? existing.quiet_hours, guest_policy ?? existing.guest_policy,
        cleanliness ?? existing.cleanliness, shared_items ?? existing.shared_items, notes ?? existing.notes,
        req.params.id
    );

    const updated = db.prepare('SELECT * FROM roommate_agreements WHERE id = ?').get(req.params.id);
    res.json(updated);
});

// DELETE /api/agreements/:id
router.delete('/:id', (req, res) => {
    const result = db.prepare('DELETE FROM roommate_agreements WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Agreement not found.' });
    res.json({ message: 'Agreement deleted.' });
});

module.exports = router;
