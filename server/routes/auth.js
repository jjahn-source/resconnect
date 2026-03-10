const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { JWT_SECRET, authMiddleware } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
    const { username, email, password, full_name, role, community, neighborhood } = req.body;

    if (!username || !email || !password || !full_name) {
        return res.status(400).json({ error: 'Username, email, password, and full name are required.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
    if (existing) {
        return res.status(409).json({ error: 'Username or email already exists.' });
    }

    const password_hash = bcrypt.hashSync(password, 10);

    const result = db.prepare(`
    INSERT INTO users (username, email, password_hash, full_name, role, community, neighborhood)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(username, email, password_hash, full_name, role || 'ra', community || null, neighborhood || null);

    const token = jwt.sign(
        { id: result.lastInsertRowid, username, role: role || 'ra' },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    res.status(201).json({
        token,
        user: { id: result.lastInsertRowid, username, email, full_name, role: role || 'ra', community, neighborhood }
    });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const validPassword = bcrypt.compareSync(password, user.password_hash);
    if (!validPassword) {
        return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    res.json({
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
            community: user.community,
            neighborhood: user.neighborhood
        }
    });
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
    const user = db.prepare('SELECT id, username, email, full_name, role, community, neighborhood FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
        return res.status(404).json({ error: 'User not found.' });
    }
    res.json(user);
});

module.exports = router;
