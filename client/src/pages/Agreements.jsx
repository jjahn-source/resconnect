import { useState, useEffect } from 'react';
import { agreementsAPI } from '../services/api';
import styles from './Agreements.module.css';

export default function Agreements() {
    const [summary, setSummary] = useState([]);
    const [hallAgreements, setHallAgreements] = useState([]);
    const [selectedHall, setSelectedHall] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        agreementsAPI.getSummary({ neighborhood: 'North Campus' })
            .then(setSummary)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const viewHall = async (hallName) => {
        const agreements = await agreementsAPI.getAll({ hall: hallName });
        setHallAgreements(agreements);
        setSelectedHall(hallName);
    };

    // Group by community
    const byCommunity = summary.reduce((acc, h) => {
        if (!acc[h.community]) acc[h.community] = [];
        acc[h.community].push(h);
        return acc;
    }, {});

    const statusClass = (s) => {
        if (s === 'not_started') return styles.statusNotStarted;
        if (s === 'saved') return styles.statusSaved;
        if (s === 'submitted') return styles.statusSubmitted;
        return '';
    };

    if (loading) return <div className={styles.emptyState}>Loading agreements...</div>;

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Roommate Agreement Springboard</h1>
                <div className={styles.infoBanner}>
                    <span className={styles.icon}>ℹ</span>
                    Displaying the following Neighborhoods: North Campus
                </div>
                <button className={styles.springboardBtn}>⭐ My Resident Springboard</button>
            </div>

            <div className={styles.neighborhoodHeader}>🏘️ North Campus Neighborhood</div>

            {Object.entries(byCommunity).map(([community, halls]) => (
                <div key={community}>
                    <div className={styles.communityHeader}>🏘️ {community}</div>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Hall</th>
                                <th>Not Started</th>
                                <th>Saved/Open</th>
                                <th>Submitted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {halls.map((h) => (
                                <tr key={h.hall}>
                                    <td style={{ textAlign: 'left', fontWeight: 500 }}>
                                        {h.hall} ({h.total_rooms} Rooms)
                                    </td>
                                    <td>
                                        <span className={`${styles.badge} ${h.not_started > 0 ? styles.badgeRed : styles.badgeGray}`}>
                                            {h.not_started}
                                        </span>
                                    </td>
                                    <td>{h.saved_open}</td>
                                    <td>{h.submitted}</td>
                                    <td>
                                        <button className={styles.viewBtn} onClick={() => viewHall(h.hall)}>
                                            📋 View Hall Interface
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ))}

            {selectedHall && (
                <div className={styles.modalOverlay} onClick={() => setSelectedHall(null)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2>📋 {selectedHall} — Roommate Agreements</h2>
                        {hallAgreements.length === 0 ? (
                            <div className={styles.emptyState}>No agreements found for this hall.</div>
                        ) : (
                            <table className={styles.modalTable}>
                                <thead>
                                    <tr>
                                        <th>Room</th>
                                        <th>Resident 1</th>
                                        <th>Resident 2</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hallAgreements.map((a) => (
                                        <tr key={a.id}>
                                            <td>{a.room_number}</td>
                                            <td>{a.resident1_name || '—'}</td>
                                            <td>{a.resident2_name || '—'}</td>
                                            <td>
                                                <span className={`${styles.statusBadge} ${statusClass(a.status)}`}>
                                                    {a.status === 'not_started' ? 'Not Started' : a.status === 'saved' ? 'Saved' : 'Submitted'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <button className={styles.closeBtn} onClick={() => setSelectedHall(null)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}
