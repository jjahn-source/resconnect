const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/halls — all halls with optional filtering
router.get('/', (req, res) => {
    const { community, neighborhood } = req.query;
    let query = 'SELECT * FROM halls WHERE 1=1';
    const params = [];

    if (community) { query += ' AND community = ?'; params.push(community); }
    if (neighborhood) { query += ' AND neighborhood = ?'; params.push(neighborhood); }

    query += ' ORDER BY neighborhood, community, name';
    res.json(db.prepare(query).all(...params));
});

module.exports = router;
