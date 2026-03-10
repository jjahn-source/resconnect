import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

const pageNames = {
    '/dashboard': 'Dashboard',
    '/programs': 'Programs',
    '/evaluations': 'Evaluations',
    '/agreements': 'Agreements',
    '/gaming-arena': 'Gaming Arena',
    '/selection': 'Selection',
    '/room-reassignment': 'Room Swap',
    '/surveys': 'Surveys',
};

export default function Navbar({ unreadCount }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    const initials = user?.full_name
        ? user.full_name.split(' ').map(n => n[0]).slice(0, 2).join('')
        : '?';

    const currentPage = pageNames[location.pathname] || 'ResConnect';

    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className={styles.navbar}>
            <div className={styles.pagePath}>
                <span className={styles.pathCrumb}>ResConnect</span>
                <span className={styles.pathSep}>/</span>
                <span>{currentPage}</span>
            </div>

            <div className={styles.rightSection}>
                <button className={styles.notificationBtn} title="Notifications">
                    &#9825;
                    {unreadCount > 0 && (
                        <span className={styles.notificationBadge}>{unreadCount}</span>
                    )}
                </button>

                <div className={styles.userMenu} ref={dropdownRef}>
                    <button
                        className={styles.userBtn}
                        onClick={() => setShowDropdown(!showDropdown)}
                    >
                        <div className={styles.userAvatar}>{initials}</div>
                        <span className={styles.userName}>{user?.full_name}</span>
                        <span className={styles.chevron}>▾</span>
                    </button>

                    {showDropdown && (
                        <div className={styles.dropdown}>
                            <div className={styles.dropdownHeader}>
                                <div className={styles.dropdownName}>{user?.full_name}</div>
                                <div className={styles.dropdownEmail}>{user?.email}</div>
                            </div>
                            <div className={styles.dropdownDivider} />
                            <button className={`${styles.dropdownItem} ${styles.danger}`} onClick={logout}>
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
