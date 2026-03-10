import { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { dashboardAPI } from '../services/api';
import styles from './Layout.module.css';

export default function Layout() {
    const { user, loading } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (user) {
            dashboardAPI.getStats()
                .then((data) => setUnreadCount(data.unreadCount || 0))
                .catch(() => { });
        }
    }, [user]);

    if (loading) {
        return (
            <div className={styles.loadingScreen}>
                <div className={styles.loadingDot} />
                <span className={styles.loadingText}>Loading ResConnect...</span>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className={styles.layout}>
            <Sidebar />
            <Navbar unreadCount={unreadCount} />
            <main className={styles.mainContent}>
                <Outlet />
            </main>
        </div>
    );
}
