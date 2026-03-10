import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Login.module.css';

export default function Login() {
    const { user, login, register } = useAuth();
    const navigate = useNavigate();
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({ username: '', password: '', email: '', full_name: '', community: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to="/dashboard" replace />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isRegister) {
                await register(form);
            } else {
                await login(form.username, form.password);
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.loginPage}>
            <div className={styles.loginLeft}>
                <div className={styles.leftBrand}>
                    <div className={styles.leftLogoMark}>RC</div>
                    <span className={styles.leftLogoText}>ResConnect</span>
                </div>
                <h1 className={styles.leftHeadline}>University Housing,<br />Managed Better.</h1>
                <p className={styles.leftSub}>
                    A central platform for Resident Advisors to manage programs,
                    resident data, facility bookings, and community operations.
                </p>
                <div className={styles.leftDecor}>University Housing Portal</div>
            </div>

            <div className={styles.loginCard}>
                <div className={styles.cardHeading}>
                    <h2 className={styles.cardTitle}>
                        {isRegister ? 'Create Account' : 'Sign In'}
                    </h2>
                    <p className={styles.cardSub}>
                        {isRegister ? 'Join your housing team' : 'Welcome back to ResConnect'}
                    </p>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <form className={styles.form} onSubmit={handleSubmit}>
                    <div className={styles.fieldGroup}>
                        <label className={styles.label}>Username</label>
                        <input
                            className={styles.input}
                            type="text"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            placeholder="Enter your username"
                            required
                            autoFocus
                        />
                    </div>

                    {isRegister && (
                        <>
                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>Full Name</label>
                                <input
                                    className={styles.input}
                                    type="text"
                                    value={form.full_name}
                                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                                    placeholder="John Jahn"
                                    required
                                />
                            </div>
                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>Email</label>
                                <input
                                    className={styles.input}
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder="john@university.edu"
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div className={styles.fieldGroup}>
                        <label className={styles.label}>Password</label>
                        <input
                            className={styles.input}
                            type="password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button className={styles.submitBtn} type="submit" disabled={loading}>
                        {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
                    </button>

                    <div className={styles.toggleLink}>
                        {isRegister ? 'Already have an account?' : "Don't have an account?"}
                        <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
                            {isRegister ? 'Sign In' : 'Register'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
