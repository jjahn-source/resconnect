import { useState, useEffect } from 'react';
import { residentsAPI, hallsAPI } from '../services/api';
import styles from './Shared.module.css';

export default function RoomReassignment() {
    const [residents, setResidents] = useState([]);
    const [halls, setHalls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showSwap, setShowSwap] = useState(false);
    const [swapForm, setSwapForm] = useState({ resident1: '', resident2: '', newRoom1: '', newRoom2: '' });

    useEffect(() => {
        Promise.all([residentsAPI.getAll(), hallsAPI.getAll()])
            .then(([r, h]) => { setResidents(r); setHalls(h); })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = residents.filter(r =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.room_number.toLowerCase().includes(search.toLowerCase()) ||
        r.hall.toLowerCase().includes(search.toLowerCase())
    );

    // Group by hall
    const byHall = filtered.reduce((acc, r) => {
        if (!acc[r.hall]) acc[r.hall] = [];
        acc[r.hall].push(r);
        return acc;
    }, {});

    const handleSwap = async (e) => {
        e.preventDefault();
        const r1 = residents.find(r => r.id === parseInt(swapForm.resident1));
        const r2 = residents.find(r => r.id === parseInt(swapForm.resident2));
        if (!r1 || !r2) return alert('Please select two residents.');
        try {
            await residentsAPI.update(r1.id, { room_number: r2.room_number, hall: r2.hall });
            await residentsAPI.update(r2.id, { room_number: r1.room_number, hall: r1.hall });
            const data = await residentsAPI.getAll();
            setResidents(data);
            setShowSwap(false);
            alert('Room swap completed successfully!');
        } catch (e) { alert(e.message); }
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Room Reassignment</h1>
                <p>Manage room swaps and reassignments across residence halls.</p>
            </div>

            <div className={styles.toolbar}>
                <input
                    className={styles.searchBar}
                    placeholder="🔍 Search by name, room, or hall..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setShowSwap(true)}>
                    🔄 Room Swap
                </button>
            </div>

            {loading ? (
                <div className={styles.emptyState}>Loading room data...</div>
            ) : (
                Object.entries(byHall).map(([hall, hallResidents]) => (
                    <div key={hall} className={styles.section}>
                        <h2 className={styles.sectionTitle}>🏢 {hall} ({hallResidents.length} residents)</h2>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Room</th>
                                    <th>Resident</th>
                                    <th>Community</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {hallResidents.map((r) => (
                                    <tr key={r.id}>
                                        <td style={{ fontWeight: 700 }}>{r.room_number}</td>
                                        <td>{r.name}</td>
                                        <td>{r.community}</td>
                                        <td>{r.email}</td>
                                        <td><span className={`${styles.badge} ${styles.badgeActive}`}>{r.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))
            )}

            {showSwap && (
                <div className={styles.modalOverlay} onClick={() => setShowSwap(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2>🔄 Room Swap</h2>
                        <form className={styles.form} onSubmit={handleSwap}>
                            <div className={styles.fieldGroup}>
                                <label>Resident 1</label>
                                <select value={swapForm.resident1} onChange={(e) => setSwapForm({ ...swapForm, resident1: e.target.value })} required>
                                    <option value="">Select resident...</option>
                                    {residents.map(r => <option key={r.id} value={r.id}>{r.name} — Room {r.room_number} ({r.hall})</option>)}
                                </select>
                            </div>
                            <div className={styles.fieldGroup}>
                                <label>Resident 2</label>
                                <select value={swapForm.resident2} onChange={(e) => setSwapForm({ ...swapForm, resident2: e.target.value })} required>
                                    <option value="">Select resident...</option>
                                    {residents.map(r => <option key={r.id} value={r.id}>{r.name} — Room {r.room_number} ({r.hall})</option>)}
                                </select>
                            </div>
                            <p style={{ fontSize: 13, color: '#888' }}>Both residents will be swapped to each other's rooms.</p>
                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btn} style={{ background: '#eee', color: '#555' }} onClick={() => setShowSwap(false)}>Cancel</button>
                                <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>Confirm Swap</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
