const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/bookings
router.get('/', (req, res) => {
    const { user_id, facility, status } = req.query;
    let query = 'SELECT b.*, u.full_name as booked_by FROM bookings b LEFT JOIN users u ON b.user_id = u.id WHERE 1=1';
    const params = [];

    if (user_id) { query += ' AND b.user_id = ?'; params.push(user_id); }
    if (facility) { query += ' AND b.facility = ?'; params.push(facility); }
    if (status) { query += ' AND b.status = ?'; params.push(status); }

    query += ' ORDER BY b.date ASC, b.time_start ASC';
    res.json(db.prepare(query).all(...params));
});

// POST /api/bookings
router.post('/', (req, res) => {
    const { facility, date, time_start, time_end, notes } = req.body;
    if (!facility || !date || !time_start || !time_end) {
        return res.status(400).json({ error: 'Facility, date, start time, and end time are required.' });
    }

    // Check for conflicts
    const conflict = db.prepare(`
    SELECT * FROM bookings WHERE facility = ? AND date = ? AND status != 'cancelled'
    AND ((time_start <= ? AND time_end > ?) OR (time_start < ? AND time_end >= ?) OR (time_start >= ? AND time_end <= ?))
  `).get(facility, date, time_start, time_start, time_end, time_end, time_start, time_end);

    if (conflict) {
        return res.status(409).json({ error: 'Time slot conflicts with an existing booking.' });
    }

    const result = db.prepare(`
    INSERT INTO bookings (user_id, facility, date, time_start, time_end, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(req.user.id, facility, date, time_start, time_end, notes || '');

    res.status(201).json(db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid));
});

// DELETE /api/bookings/:id
router.delete('/:id', (req, res) => {
    const result = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Booking not found.' });
    res.json({ message: 'Booking cancelled.' });
});

module.exports = router;
