import { NavLink, useLocation } from 'react-router-dom';
import styles from './Sidebar.module.css';

const navItems = [
    { to: '/dashboard', icon: '⌂', label: 'Dashboard' },
    { to: '/programs', icon: '◈', label: 'Programs' },
    { to: '/evaluations', icon: '◉', label: 'Evaluations' },
    { to: '/agreements', icon: '◎', label: 'Agreements' },
    { to: '/gaming-arena', icon: '◇', label: 'Gaming Arena' },
    { to: '/selection', icon: '≡', label: 'Selection' },
    { to: '/room-reassignment', icon: '⇄', label: 'Room Swap' },
    { to: '/surveys', icon: '◫', label: 'Surveys' },
];

export default function Sidebar() {
    return (
        <nav className={styles.sidebar}>
            <div className={styles.logo}>
                <div className={styles.logoMark}>RC</div>
                <span className={styles.logoText}>ResConnect</span>
            </div>

            <div className={styles.navSection}>
                <div className={styles.navLabel}>Main Menu</div>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `${styles.navItem} ${isActive ? styles.active : ''}`
                        }
                    >
                        <span className={styles.navIcon}>{item.icon}</span>
                        <span className={styles.navText}>{item.label}</span>
                    </NavLink>
                ))}
            </div>

            <div className={styles.sidebarFooter}>
                <div className={styles.version}>ResConnect v1.0</div>
            </div>
        </nav>
    );
}
