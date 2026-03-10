const express = require('express');
const cors = require('cors');
const path = require('path');
const { authMiddleware } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const programRoutes = require('./routes/programs');
const agreementRoutes = require('./routes/agreements');
const residentRoutes = require('./routes/residents');
const evaluationRoutes = require('./routes/evaluations');
const bookingRoutes = require('./routes/bookings');
const surveyRoutes = require('./routes/surveys');
const dashboardRoutes = require('./routes/dashboard');
const hallRoutes = require('./routes/halls');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging (development)
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
});

// Public routes (no auth required)
app.use('/api/auth', authRoutes);

// Protected routes (auth required)
app.use('/api/programs', authMiddleware, programRoutes);
app.use('/api/agreements', authMiddleware, agreementRoutes);
app.use('/api/residents', authMiddleware, residentRoutes);
app.use('/api/evaluations', authMiddleware, evaluationRoutes);
app.use('/api/bookings', authMiddleware, bookingRoutes);
app.use('/api/surveys', authMiddleware, surveyRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/halls', authMiddleware, hallRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
    });
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
    console.log(`\n🏠 ResConnect API Server running on http://localhost:${PORT}`);
    console.log(`📊 Database: ${path.join(__dirname, 'db/resconnect.db')}`);
    console.log(`🔑 Auth: JWT + bcrypt\n`);
});
