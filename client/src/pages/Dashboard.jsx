import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import styles from './Dashboard.module.css';

const statCards = (stats) => [
    { value: stats.totalResidents, label: 'Active Residents', icon: '◉', bg: 'var(--blue-dim)', color: 'var(--blue)' },
    { value: stats.upcomingPrograms, label: 'Upcoming Programs', icon: '◈', bg: 'var(--green-dim)', color: 'var(--green)' },
    { value: stats.pendingAgreements, label: 'Pending Agreements', icon: '◎', bg: 'var(--amber-dim)', color: 'var(--amber)' },
    { value: stats.pendingEvals, label: 'Pending Evals', icon: '◉', bg: 'var(--purple-dim)', color: 'var(--purple)' },
    { value: stats.activeBookings, label: 'Active Bookings', icon: '◇', bg: 'var(--red-dim)', color: 'var(--red)' },
    { value: stats.totalSurveyResponses, label: 'Survey Responses', icon: '◫', bg: 'var(--accent-dim)', color: 'var(--accent)' },
];

export default function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        dashboardAPI.getStats()
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className={styles.emptyState}>Loading...</div>;

    const stats = data?.stats || {};
    const notifications = data?.notifications || [];
    const recentPrograms = data?.recentPrograms || [];

    return (
        <div className={styles.page}>
            <div className={styles.welcomeBanner}>
                <h1>Good {getTimeOfDay()}, {user?.full_name?.split(' ')[0]}.</h1>
                <p>Housing management overview — {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>

            <div className={styles.statsGrid}>
                {statCards(stats).map((s, i) => (
                    <div key={i} className={styles.statCard} style={{ animationDelay: `${i * 0.05}s` }}>
                        <div className={styles.statLeft}>
                            <div className={styles.statValue}>{s.value ?? '—'}</div>
                            <div className={styles.statLabel}>{s.label}</div>
                        </div>
                        <div className={styles.statIconWrap} style={{ background: s.bg, color: s.color }}>
                            {s.icon}
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.gridRow}>
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Notifications</h2>
                    {notifications.length === 0 ? (
                        <div className={styles.emptyState}>No notifications</div>
                    ) : (
                        notifications.map((n) => (
                            <div key={n.id} className={styles.notificationItem}>
                                <div className={`${styles.notifDot} ${styles[n.type]}`} />
                                <span className={`${styles.notifMessage} ${n.is_read ? '' : styles.notifUnread}`}>
                                    {n.message}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Upcoming Programs</h2>
                    {recentPrograms.length === 0 ? (
                        <div className={styles.emptyState}>No upcoming programs</div>
                    ) : (
                        recentPrograms.map((p) => (
                            <div key={p.id} className={styles.eventRow}>
                                <div>
                                    <div className={styles.eventName}>{p.name}</div>
                                    <div className={styles.eventDate}>{p.community} · {p.time_start} – {p.time_end}</div>
                                </div>
                                <span className={styles.eventBadge}>
                                    {new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

function getTimeOfDay() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
}
