import { useState, useEffect } from 'react';
import { surveysAPI } from '../services/api';
import styles from './Shared.module.css';

export default function Surveys() {
    const [surveys, setSurveys] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', target_hall: 'All', questions: [] });
    const [newQuestion, setNewQuestion] = useState('');

    useEffect(() => {
        surveysAPI.getAll()
            .then(setSurveys)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await surveysAPI.create({ ...form, questions: form.questions.map(q => ({ question: q, type: 'text' })) });
            setShowModal(false);
            setForm({ title: '', description: '', target_hall: 'All', questions: [] });
            const data = await surveysAPI.getAll();
            setSurveys(data);
        } catch (e) { alert(e.message); }
    };

    const addQuestion = () => {
        if (newQuestion.trim()) {
            setForm({ ...form, questions: [...form.questions, newQuestion.trim()] });
            setNewQuestion('');
        }
    };

    const removeQuestion = (i) => {
        setForm({ ...form, questions: form.questions.filter((_, idx) => idx !== i) });
    };

    const statusBadge = (s) => {
        if (s === 'active') return styles.badgeActive;
        if (s === 'closed') return styles.badgeClosed;
        return '';
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Resident Surveys</h1>
                <p>Create and manage surveys to gather feedback from your residents.</p>
            </div>

            <div className={styles.toolbar}>
                <h2 className={styles.sectionTitle} style={{ border: 'none', padding: 0, margin: 0 }}>Survey Analytics</h2>
                <button className={`${styles.btn} ${styles.btnSuccess}`} onClick={() => setShowModal(true)}>
                    + Create Survey
                </button>
            </div>

            <div className={styles.grid}>
                {loading ? (
                    <div className={styles.emptyState}>Loading surveys...</div>
                ) : surveys.length === 0 ? (
                    <div className={styles.emptyState}>No surveys created yet.</div>
                ) : (
                    surveys.map((s) => (
                        <div key={s.id} className={styles.card}>
                            <div className={styles.cardHeader}>
                                <span className={styles.cardTitle}>{s.title}</span>
                                <span className={`${styles.badge} ${statusBadge(s.status)}`}>{s.status}</span>
                            </div>
                            <p style={{ fontSize: 13, color: '#666', margin: '0 0 8px' }}>{s.description}</p>
                            <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>
                                📍 Target: {s.target_hall} · 📝 {Array.isArray(s.questions) ? s.questions.length : 0} questions
                            </div>

                            <div className={styles.chartContainer}>
                                <div className={styles.chartBar}>
                                    <div className={styles.chartBarValue}>{s.responses_count}</div>
                                    <div className={styles.chartBarLabel}>Responses</div>
                                    <div className={styles.chartBarFill} style={{ width: `${Math.min(100, s.responses_count * 2)}%` }} />
                                </div>
                                <div className={styles.chartBar}>
                                    <div className={styles.chartBarValue}>{Math.round((s.responses_count / (s.target_hall === 'All' ? 100 : 50)) * 100)}%</div>
                                    <div className={styles.chartBarLabel}>Response Rate</div>
                                    <div className={styles.chartBarFill} style={{ width: `${Math.min(100, (s.responses_count / 50) * 100)}%`, background: '#27ae60' }} />
                                </div>
                            </div>

                            <div className={styles.progressBar} style={{ marginTop: 12 }}>
                                <div className={styles.progressFill} style={{ width: `${Math.min(100, s.responses_count * 2)}%` }} />
                            </div>

                            <div style={{ fontSize: 11, color: '#aaa', marginTop: 6 }}>
                                Created by {s.created_by} · {new Date(s.created_at).toLocaleDateString()}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2>Create New Survey</h2>
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <div className={styles.fieldGroup}>
                                <label>Survey Title</label>
                                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Room Satisfaction Survey" required />
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Description</label>
                                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the purpose of this survey..." />
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Target Hall</label>
                                <select value={form.target_hall} onChange={(e) => setForm({ ...form, target_hall: e.target.value })}>
                                    <option value="All">All Halls</option>
                                    <option value="Cobb Hall">Cobb Hall</option>
                                    <option value="Connor Hall">Connor Hall</option>
                                    <option value="Kenan Hall">Kenan Hall</option>
                                    <option value="Alexander Hall">Alexander Hall</option>
                                </select>
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Questions</label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input value={newQuestion} onChange={(e) => setNewQuestion(e.target.value)} placeholder="Add a question..." style={{ flex: 1 }} />
                                    <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={addQuestion}>Add</button>
                                </div>
                                {form.questions.map((q, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
                                        <span style={{ flex: 1, fontSize: 13 }}>{i + 1}. {q}</span>
                                        <button type="button" style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer' }} onClick={() => removeQuestion(i)}>✕</button>
                                    </div>
                                ))}
                            </div>
                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btn} style={{ background: '#eee', color: '#555' }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className={`${styles.btn} ${styles.btnSuccess}`}>Create Survey</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
