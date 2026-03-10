import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { programsAPI } from '../services/api';
import styles from './Programs.module.css';

const TABS = [
    { key: 'my', label: 'My Current', icon: '👤' },
    { key: 'community', label: 'Community Current', icon: '🏘️' },
    { key: 'post', label: 'My Post-Programming', icon: '👥' },
    { key: 'all', label: 'All Records', icon: '📁' },
    { key: 'proposals', label: 'Program Proposals', icon: '🏛️' },
];

const EMPTY_FORM = { programming_type: '', name: '', date: '', time_start: '', time_end: '', community: '', budget: '', description: '', type: 'CPP' };

export default function Programs() {
    const { user } = useAuth();
    const [programs, setPrograms] = useState([]);
    const [activeTab, setActiveTab] = useState('my');
    const [filters, setFilters] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadPrograms(); }, []);

    const loadPrograms = async () => {
        try {
            setLoading(true);
            const data = await programsAPI.getAll();
            setPrograms(data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const filteredPrograms = useMemo(() => {
        let list = [...programs];

        // Tab filter
        if (activeTab === 'my') list = list.filter(p => p.user_id === user?.id && p.status !== 'completed');
        else if (activeTab === 'community') list = list.filter(p => p.status !== 'completed');
        else if (activeTab === 'post') list = list.filter(p => p.user_id === user?.id && p.status === 'completed');
        else if (activeTab === 'proposals') list = list.filter(p => p.status === 'proposed');

        // Column filters
        Object.entries(filters).forEach(([key, value]) => {
            if (value) {
                list = list.filter(p => String(p[key] || '').toLowerCase().includes(value.toLowerCase()));
            }
        });

        return list;
    }, [programs, activeTab, filters, user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await programsAPI.update(editId, form);
            } else {
                await programsAPI.create(form);
            }
            setShowModal(false);
            setForm(EMPTY_FORM);
            setEditId(null);
            loadPrograms();
        } catch (e) { alert(e.message); }
    };

    const handleEdit = (p) => {
        setForm({ programming_type: p.programming_type, name: p.name, date: p.date, time_start: p.time_start, time_end: p.time_end, community: p.community, budget: p.budget, description: p.description || '', type: p.type });
        setEditId(p.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this program?')) return;
        try { await programsAPI.delete(id); loadPrograms(); } catch (e) { alert(e.message); }
    };

    const statusClass = (s) => {
        if (s === 'scheduled') return styles.statusScheduled;
        if (s === 'proposed') return styles.statusProposed;
        if (s === 'completed') return styles.statusCompleted;
        if (s === 'cancelled') return styles.statusCancelled;
        return '';
    };

    const columns = [
        { key: 'id', label: 'ID' },
        { key: 'type', label: 'Type' },
        { key: 'programming_type', label: 'Programming Type' },
        { key: 'name', label: 'Name' },
        { key: 'date', label: 'Date' },
        { key: 'time_start', label: 'Time Start' },
        { key: 'time_end', label: 'Time End' },
        { key: 'community', label: 'Community' },
    ];

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1>Program Springboard for Spring 2026</h1>
            </div>

            <div className={styles.termSelector}>
                <span style={{ fontWeight: 600, marginRight: 4 }}>Term Choice</span>
                <div style={{ marginTop: 12 }}>
                    <label>Term: <span style={{ color: '#e74c3c' }}>*</span></label>
                    <select defaultValue="spring2026">
                        <option value="spring2026">Spring 2026 (Current)</option>
                        <option value="fall2025">Fall 2025</option>
                    </select>
                    <button className={styles.termBtn}>✔ Change Term</button>
                </div>
            </div>

            <div className={styles.tabs}>
                {TABS.map((tab) => (
                    <button
                        key={tab.key}
                        className={`${styles.tab} ${activeTab === tab.key ? styles.active : ''}`}
                        onClick={() => setActiveTab(tab.key)}
                    >
                        {tab.icon} {tab.label}
                        {tab.key === 'my' && <span className={styles.tabBadge}>{programs.filter(p => p.user_id === user?.id && p.status !== 'completed').length}</span>}
                        {tab.key === 'community' && <span className={styles.tabBadge}>{programs.filter(p => p.status !== 'completed').length}</span>}
                        {tab.key === 'post' && <span className={styles.tabBadge}>{programs.filter(p => p.user_id === user?.id && p.status === 'completed').length}</span>}
                    </button>
                ))}
            </div>

            <h2 className={styles.sectionTitle}>Owned Programs</h2>
            <p className={styles.sectionSub}>Below you will see the currently scheduled community programs you are the owner of.</p>

            <div className={styles.toolbar}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button className={styles.clearFiltersBtn} onClick={() => setFilters({})} title="Clear filters">🚫</button>
                    <span className={styles.recordCount}>{filteredPrograms.length} Records</span>
                </div>
                <button className={styles.addBtn} onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowModal(true); }}>
                    + Add Program
                </button>
            </div>

            <div className={styles.tableWrap}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key}>
                                    {col.label} ⇅
                                    <input
                                        className={styles.filterInput}
                                        placeholder=""
                                        value={filters[col.key] || ''}
                                        onChange={(e) => setFilters({ ...filters, [col.key]: e.target.value })}
                                    />
                                </th>
                            ))}
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={columns.length + 1} className={styles.emptyState}>Loading...</td></tr>
                        ) : filteredPrograms.length === 0 ? (
                            <tr><td colSpan={columns.length + 1} className={styles.emptyState}>No programs found.</td></tr>
                        ) : (
                            filteredPrograms.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id + 16090}</td>
                                    <td>{p.type}</td>
                                    <td>{p.programming_type}</td>
                                    <td>{p.name}</td>
                                    <td>{new Date(p.date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</td>
                                    <td>{p.time_start}</td>
                                    <td>{p.time_end}</td>
                                    <td>{p.community}</td>
                                    <td>
                                        <button className={styles.actionBtn} onClick={() => handleEdit(p)} title="Edit">ℹ️</button>
                                        <button className={`${styles.actionBtn}`} onClick={() => handleEdit(p)} title="View">📄</button>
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
                        <h2>{editId ? 'Edit Program' : 'Add New Program'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className={styles.modalField}>
                                <label>Programming Type</label>
                                <select value={form.programming_type} onChange={(e) => setForm({ ...form, programming_type: e.target.value })} required>
                                    <option value="">Select type...</option>
                                    <option value="RA - Active Program">RA - Active Program</option>
                                    <option value="RA - Passive Program">RA - Passive Program</option>
                                    <option value="RA - Consistent Connection">RA - Consistent Connection</option>
                                    <option value="RA - Community Service">RA - Community Service</option>
                                </select>
                            </div>
                            <div className={styles.modalField}>
                                <label>Program Name</label>
                                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Movie and Pizza Night" required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                <div className={styles.modalField}>
                                    <label>Date</label>
                                    <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                                </div>
                                <div className={styles.modalField}>
                                    <label>Start Time</label>
                                    <input value={form.time_start} onChange={(e) => setForm({ ...form, time_start: e.target.value })} placeholder="05:45 PM" required />
                                </div>
                                <div className={styles.modalField}>
                                    <label>End Time</label>
                                    <input value={form.time_end} onChange={(e) => setForm({ ...form, time_end: e.target.value })} placeholder="07:45 PM" required />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div className={styles.modalField}>
                                    <label>Community</label>
                                    <input value={form.community} onChange={(e) => setForm({ ...form, community: e.target.value })} placeholder="Lower Quad" required />
                                </div>
                                <div className={styles.modalField}>
                                    <label>Budget ($)</label>
                                    <input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} placeholder="75.00" />
                                </div>
                            </div>
                            <div className={styles.modalField}>
                                <label>Description</label>
                                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your program..." />
                            </div>
                            <div className={styles.modalActions}>
                                <button type="button" className={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className={styles.saveBtn}>{editId ? 'Update' : 'Create'} Program</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
