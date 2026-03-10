const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/dashboard — aggregate stats for the dashboard
router.get('/', (req, res) => {
    const userId = req.user.id;

    const totalResidents = db.prepare("SELECT COUNT(*) as count FROM residents WHERE status = 'active'").get().count;
    const totalPrograms = db.prepare('SELECT COUNT(*) as count FROM programs WHERE user_id = ?').get(userId).count;
    const upcomingPrograms = db.prepare("SELECT COUNT(*) as count FROM programs WHERE user_id = ? AND date >= date('now')").get(userId).count;
    const totalAgreements = db.prepare('SELECT COUNT(*) as count FROM roommate_agreements').get().count;
    const pendingAgreements = db.prepare("SELECT COUNT(*) as count FROM roommate_agreements WHERE status = 'not_started'").get().count;
    const submittedAgreements = db.prepare("SELECT COUNT(*) as count FROM roommate_agreements WHERE status = 'submitted'").get().count;
    const pendingEvals = db.prepare("SELECT COUNT(*) as count FROM evaluations WHERE user_id = ? AND status = 'pending'").get(userId).count;
    const activeBookings = db.prepare("SELECT COUNT(*) as count FROM bookings WHERE user_id = ? AND status != 'cancelled'").get(userId).count;
    const activeSurveys = db.prepare("SELECT COUNT(*) as count FROM surveys WHERE status = 'active'").get().count;
    const totalSurveyResponses = db.prepare('SELECT SUM(responses_count) as total FROM surveys WHERE user_id = ?').get(userId).total || 0;

    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10').all(userId);
    const unreadCount = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(userId).count;

    const recentPrograms = db.prepare("SELECT * FROM programs WHERE user_id = ? AND date >= date('now') ORDER BY date ASC LIMIT 5").all(userId);

    res.json({
        stats: {
            totalResidents,
            totalPrograms,
            upcomingPrograms,
            totalAgreements,
            pendingAgreements,
            submittedAgreements,
            pendingEvals,
            activeBookings,
            activeSurveys,
            totalSurveyResponses,
        },
        notifications,
        unreadCount,
        recentPrograms,
    });
});

// PUT /api/dashboard/notifications/:id/read
router.put('/notifications/:id/read', (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ message: 'Notification marked as read.' });
});

// PUT /api/dashboard/notifications/read-all
router.put('/notifications/read-all', (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    res.json({ message: 'All notifications marked as read.' });
});

module.exports = router;
