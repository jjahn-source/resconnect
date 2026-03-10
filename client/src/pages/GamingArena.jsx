import { useState, useEffect } from 'react';
import { bookingsAPI } from '../services/api';
import styles from './Shared.module.css';

const FACILITIES = [
    { name: 'Community Room A', capacity: 50, amenities: 'Projector, Sound System, Tables' },
    { name: 'Community Room B', capacity: 30, amenities: 'Whiteboard, Tables, Chairs' },
    { name: 'Game Room', capacity: 20, amenities: 'TV, Game Consoles, Board Games' },
    { name: 'Study Lounge A', capacity: 15, amenities: 'Quiet Space, Outlets, WiFi' },
    { name: 'Study Lounge B', capacity: 15, amenities: 'Quiet Space, Outlets, WiFi' },
    { name: 'Courtyard', capacity: 100, amenities: 'Outdoor Space, Seating, Lighting' },
    { name: 'Fitness Center', capacity: 25, amenities: 'Equipment, Mirrors, Sound System' },
    { name: 'Media Room', capacity: 12, amenities: 'Large Screen, Surround Sound, Seating' },
];

export default function GamingArena() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedFacility, setSelectedFacility] = useState('');
    const [form, setForm] = useState({ facility: '', date: '', time_start: '', time_end: '', notes: '' });

    useEffect(() => {
        bookingsAPI.getAll()
            .then(setBookings)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleBook = (facilityName) => {
        setSelectedFacility(facilityName);
        setForm({ ...form, facility: facilityName });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await bookingsAPI.create(form);
            setShowModal(false);
            setForm({ facility: '', date: '', time_start: '', time_end: '', notes: '' });
            const data = await bookingsAPI.getAll();
            setBookings(data);
        } catch (e) { alert(e.message); }
    };

    const handleCancel = async (id) => {
        if (!confirm('Cancel this booking?')) return;
        try {
            await bookingsAPI.cancel(id);
            const data = await bookingsAPI.getAll();
            setBookings(data);
        } catch (e) { alert(e.message); }
    };

    const statusBadge = (s) => {
        if (s === 'confirmed') return styles.badgeConfirmed;
        if (s === 'pending') return styles.badgePending;
        if (s === 'cancelled') return styles.badgeCancelled;
        return '';
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Gaming Arena & Facility Booking</h1>
                <p>Reserve community spaces for programs, study sessions, and events.</p>
            </div>

            <div className={styles.toolbar}>
                <h2 className={styles.sectionTitle} style={{ border: 'none', padding: 0, margin: 0 }}>Available Facilities</h2>
            </div>

            <div className={styles.grid}>
                {FACILITIES.map((f) => {
                    const activeCount = bookings.filter(b => b.facility === f.name && b.status !== 'cancelled').length;
                    return (
                        <div key={f.name} className={styles.facilityCard}>
                            <div className={styles.facilityName}>{f.name}</div>
                            <div className={styles.facilityInfo}>👥 Capacity: {f.capacity}</div>
                            <div className={styles.facilityInfo}>🔧 {f.amenities}</div>
                            <div className={styles.facilityInfo}>📅 {activeCount} active booking(s)</div>
                            <button
                                className={`${styles.btn} ${styles.btnPrimary}`}
                                style={{ marginTop: 12, width: '100%' }}
                                onClick={() => handleBook(f.name)}
                            >
                                Book This Facility
                            </button>
                        </div>
                    );
                })}
            </div>

            <div className={styles.section} style={{ marginTop: 24 }}>
                <h2 className={styles.sectionTitle}>My Bookings</h2>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Facility</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                            <th>Notes</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={6} className={styles.emptyState}>Loading...</td></tr>
                        ) : bookings.length === 0 ? (
                            <tr><td colSpan={6} className={styles.emptyState}>No bookings yet.</td></tr>
                        ) : (
                            bookings.map((b) => (
                                <tr key={b.id}>
                                    <td style={{ fontWeight: 600 }}>{b.facility}</td>
                                    <td>{new Date(b.date).toLocaleDateString()}</td>
                                    <td>{b.time_start} – {b.time_end}</td>
                                    <td><span className={`${styles.badge} ${statusBadge(b.status)}`}>{b.status}</span></td>
                                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.notes || '—'}</td>
                                    <td>
                                        {b.status !== 'cancelled' && (
                                            <button className={`${styles.btn} ${styles.btnDanger}`} style={{ fontSize: 12, padding: '5px 12px' }} onClick={() => handleCancel(b.id)}>
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2>📅 Book: {selectedFacility}</h2>
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <div className={styles.fieldGroup}>
                                <label>Date</label>
                                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                            </div>
                            <div className={styles.fieldRow}>
                                <div className={styles.fieldGroup}>
                                    <label>Start Time</label>
                                    <input value={form.time_start} onChange={(e) => setForm({ ...form, time_start: e.target.value })} placeholder="05:00 PM" required />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label>End Time</label>
                                    <input value={form.time_end} onChange={(e) => setForm({ ...form, time_end: e.target.value })} placeholder="08:00 PM" required />
                                </div>
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Notes</label>
                                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any special requirements..." />
                            </div>
                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btn} style={{ background: '#eee', color: '#555' }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className={`${styles.btn} ${styles.btnSuccess}`}>Confirm Booking</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
