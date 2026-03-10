import { useState, useEffect } from 'react';
import { residentsAPI } from '../services/api';
import styles from './Shared.module.css';

export default function Selection() {
    const [residents, setResidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', room_number: '', hall: '', community: '', neighborhood: 'North Campus', phone: '' });

    useEffect(() => {
        residentsAPI.getAll()
            .then(setResidents)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = residents.filter(r =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.hall.toLowerCase().includes(search.toLowerCase()) ||
        r.room_number.toLowerCase().includes(search.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await residentsAPI.create(form);
            setShowModal(false);
            setForm({ name: '', email: '', room_number: '', hall: '', community: '', neighborhood: 'North Campus', phone: '' });
            const data = await residentsAPI.getAll();
            setResidents(data);
        } catch (e) { alert(e.message); }
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Selection & Recruitment</h1>
                <p>Manage resident profiles and recruitment for housing communities.</p>
            </div>

            <div className={styles.toolbar}>
                <input
                    className={styles.searchBar}
                    placeholder="🔍 Search residents by name, hall, or room..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <button className={`${styles.btn} ${styles.btnSuccess}`} onClick={() => setShowModal(true)}>
                    + Add Resident
                </button>
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Resident Directory ({filtered.length} residents)</h2>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Room</th>
                            <th>Hall</th>
                            <th>Community</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={7} className={styles.emptyState}>Loading...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan={7} className={styles.emptyState}>No residents found.</td></tr>
                        ) : (
                            filtered.map((r) => (
                                <tr key={r.id}>
                                    <td style={{ fontWeight: 600 }}>{r.name}</td>
                                    <td>{r.room_number}</td>
                                    <td>{r.hall}</td>
                                    <td>{r.community}</td>
                                    <td>{r.email}</td>
                                    <td>{r.phone || '—'}</td>
                                    <td><span className={`${styles.badge} ${styles.badgeActive}`}>{r.status}</span></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2>Add New Resident</h2>
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <div className={styles.fieldGroup}>
                                <label>Full Name</label>
                                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Alex Johnson" required />
                            </div>
                            <div className={styles.fieldRow}>
                                <div className={styles.fieldGroup}>
                                    <label>Email</label>
                                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="alex@university.edu" />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label>Phone</label>
                                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="555-0101" />
                                </div>
                            </div>
                            <div className={styles.fieldRow}>
                                <div className={styles.fieldGroup}>
                                    <label>Room Number</label>
                                    <input value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} placeholder="101A" required />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label>Hall</label>
                                    <input value={form.hall} onChange={(e) => setForm({ ...form, hall: e.target.value })} placeholder="Cobb Hall" required />
                                </div>
                            </div>
                            <div className={styles.fieldRow}>
                                <div className={styles.fieldGroup}>
                                    <label>Community</label>
                                    <input value={form.community} onChange={(e) => setForm({ ...form, community: e.target.value })} placeholder="Cobb Community" required />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label>Neighborhood</label>
                                    <select value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}>
                                        <option value="North Campus">North Campus</option>
                                        <option value="South Campus">South Campus</option>
                                    </select>
                                </div>
                            </div>
                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btn} style={{ background: '#eee', color: '#555' }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>Add Resident</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
