import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { evaluationsAPI } from '../services/api';
import styles from './Shared.module.css';

export default function Evaluations() {
    const { user } = useAuth();
    const [evaluations, setEvaluations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ type: 'weekly', title: '', due_date: '', content: '', rating: '' });

    useEffect(() => { loadEvals(); }, []);

    const loadEvals = async () => {
        try {
            const data = await evaluationsAPI.getAll({ user_id: user.id });
            setEvaluations(data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await evaluationsAPI.create(form);
            setShowModal(false);
            setForm({ type: 'weekly', title: '', due_date: '', content: '', rating: '' });
            loadEvals();
        } catch (e) { alert(e.message); }
    };

    const submitEval = async (id, content) => {
        try {
            await evaluationsAPI.update(id, { status: 'submitted', content });
            loadEvals();
        } catch (e) { alert(e.message); }
    };

    const statusBadge = (s) => {
        if (s === 'pending') return styles.badgePending;
        if (s === 'submitted') return styles.badgeSubmitted;
        return '';
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Evaluations</h1>
                <p>Track your weekly reports, self-evaluations, and supervisor check-ins.</p>
            </div>

            <div className={styles.toolbar}>
                <h2 className={styles.sectionTitle} style={{ border: 'none', padding: 0, margin: 0 }}>My Evaluations</h2>
                <button className={`${styles.btn} ${styles.btnSuccess}`} onClick={() => setShowModal(true)}>
                    + New Evaluation
                </button>
            </div>

            <div className={styles.section}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Title</th>
                            <th>Due Date</th>
                            <th>Status</th>
                            <th>Rating</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={6} className={styles.emptyState}>Loading...</td></tr>
                        ) : evaluations.length === 0 ? (
                            <tr><td colSpan={6} className={styles.emptyState}>No evaluations found.</td></tr>
                        ) : (
                            evaluations.map((ev) => (
                                <tr key={ev.id}>
                                    <td style={{ textTransform: 'capitalize' }}>{ev.type}</td>
                                    <td style={{ fontWeight: 600 }}>{ev.title}</td>
                                    <td>{ev.due_date ? new Date(ev.due_date).toLocaleDateString() : '—'}</td>
                                    <td><span className={`${styles.badge} ${statusBadge(ev.status)}`}>{ev.status}</span></td>
                                    <td>{ev.rating ? '⭐'.repeat(ev.rating) : '—'}</td>
                                    <td>
                                        {ev.status === 'pending' && (
                                            <button className={`${styles.btn} ${styles.btnPrimary}`} style={{ fontSize: 12, padding: '5px 12px' }}
                                                onClick={() => submitEval(ev.id, 'Completed weekly duties. All floor meetings held.')}>
                                                Submit
                                            </button>
                                        )}
                                        {ev.status === 'submitted' && <span style={{ color: '#27ae60', fontSize: 12 }}>✓ Completed</span>}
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
                        <h2>New Evaluation</h2>
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <div className={styles.fieldGroup}>
                                <label>Type</label>
                                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                                    <option value="weekly">Weekly Report</option>
                                    <option value="self">Self-Evaluation</option>
                                    <option value="supervisor">Supervisor Check-In</option>
                                </select>
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Title</label>
                                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Week 6 Report" required />
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Due Date</label>
                                <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Content</label>
                                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Describe your activities this week..." />
                            </div>
                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btn} style={{ background: '#eee', color: '#555' }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>Create Evaluation</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
