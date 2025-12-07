import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AuthService } from '../services/authService';
import { Quincaillerie, User, UserRole } from '../types/auth';
import { useToast } from '../hooks/useToast';
import Toast from '../components/common/Toast';
import './AdminPanel.css';

const AdminPanel: React.FC = () => {
    const { currentUser, signOut } = useAuth();
    const { toasts, removeToast, success, error } = useToast();
    const [quincailleries, setQuincailleries] = useState<Quincaillerie[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'quincailleries' | 'users'>('quincailleries');

    // Modal states
    const [showQuincaillerieModal, setShowQuincaillerieModal] = useState(false);
    const [showAdminModal, setShowAdminModal] = useState(false);
    const [selectedQuincaillerie, setSelectedQuincaillerie] = useState<string>('');

    // Form states
    const [quincaillerieForm, setQuincaillerieForm] = useState({
        name: '',
        address: '',
        phone: '',
        email: ''
    });

    const [adminForm, setAdminForm] = useState({
        name: '',
        email: '',
        password: ''
    });

    const handleLogout = async () => {
        try {
            await signOut();
        } catch (err) {
            console.error('Logout error', err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [quincData, userData] = await Promise.all([
                AuthService.getAllQuincailleries(),
                AuthService.getAllUsers()
            ]);
            setQuincailleries(quincData);
            setUsers(userData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateQuincaillerie = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentUser) {
            error('Utilisateur non connecté');
            return;
        }

        setLoading(true);
        try {
            await AuthService.createQuincaillerie(quincaillerieForm, currentUser.uid);
            setShowQuincaillerieModal(false);
            setQuincaillerieForm({ name: '', address: '', phone: '', email: '' });
            await loadData();
            success('Quincaillerie créée avec succès !');
        } catch (error: any) {
            error(error.message || 'Erreur lors de la création');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentUser) {
            error('Utilisateur non connecté');
            return;
        }

        setLoading(true);
        try {
            await AuthService.createAdmin(
                adminForm.email,
                adminForm.password,
                adminForm.name,
                selectedQuincaillerie,
                currentUser.uid
            );
            setShowAdminModal(false);
            setAdminForm({ name: '', email: '', password: '' });
            setSelectedQuincaillerie('');
            await loadData();
            success('Administrateur créé avec succès !');
        } catch (error: any) {
            alert('❌ Erreur: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const getRoleBadge = (role: UserRole) => {
        const badges = {
            [UserRole.ADMIN_GENERAL]: { label: 'Admin Général', class: 'badge-admin-general' },
            [UserRole.ADMIN]: { label: 'Admin', class: 'badge-admin' },
            [UserRole.CAISSIER]: { label: 'Caissier', class: 'badge-caissier' }
        };
        const badge = badges[role];
        return <span className={`role-badge ${badge.class}`}>{badge.label}</span>;
    };

    if (loading && quincailleries.length === 0) {
        return <div className="admin-panel"><div className="loading">Chargement...</div></div>;
    }

    return (
        <div className="admin-panel">
            <div className="admin-header">
                <h1>Panneau d'Administration</h1>
                <p>Gestion des quincailleries et utilisateurs</p>
            </div>

            {/* Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'quincailleries' ? 'active' : ''}`}
                    onClick={() => setActiveTab('quincailleries')}
                >
                    🏪 Quincailleries ({quincailleries.length})
                </button>
                <button
                    className={`tab ${activeTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    👥 Utilisateurs ({users.length})
                </button>
            </div>

            {/* Quincailleries Tab */}
            {activeTab === 'quincailleries' && (
                <div className="tab-content">
                    <div className="content-header">
                        <h2>Quincailleries</h2>
                        <button
                            className="btn-primary"
                            onClick={() => setShowQuincaillerieModal(true)}
                        >
                            + Nouvelle Quincaillerie
                        </button>
                    </div>

                    <div className="quincailleries-grid">
                        {quincailleries.map((quinc) => {
                            const admin = users.find(u => u.id === quinc.adminId);
                            return (
                                <div key={quinc.id} className="quincaillerie-card">
                                    <div className="card-header">
                                        <h3>{quinc.name}</h3>
                                        {admin && <span className="admin-badge">Admin: {admin.name}</span>}
                                    </div>
                                    <div className="card-body">
                                        <p><strong>📍</strong> {quinc.address}</p>
                                        <p><strong>📞</strong> {quinc.phone}</p>
                                        <p><strong>✉️</strong> {quinc.email}</p>
                                    </div>
                                    <div className="card-footer">
                                        {!quinc.adminId && (
                                            <button
                                                className="btn-secondary"
                                                onClick={() => {
                                                    setSelectedQuincaillerie(quinc.id);
                                                    setShowAdminModal(true);
                                                }}
                                            >
                                                Créer un Admin
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="tab-content">
                    <div className="content-header">
                        <h2>Utilisateurs</h2>
                    </div>

                    <div className="users-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nom</th>
                                    <th>Email</th>
                                    <th>Rôle</th>
                                    <th>Quincaillerie</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => {
                                    const quinc = quincailleries.find(q => q.id === user.quincaillerieId);
                                    return (
                                        <tr key={user.id}>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>{getRoleBadge(user.role)}</td>
                                            <td>{quinc?.name || '-'}</td>
                                            <td>
                                                <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                                                    {user.isActive ? 'Actif' : 'Inactif'}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    className="btn-small"
                                                    onClick={() => AuthService.toggleUserStatus(user.id, !user.isActive)}
                                                >
                                                    {user.isActive ? 'Désactiver' : 'Activer'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Quincaillerie Modal */}
            {showQuincaillerieModal && (
                <div className="modal-overlay" onClick={() => setShowQuincaillerieModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Nouvelle Quincaillerie</h2>
                            <button onClick={() => setShowQuincaillerieModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateQuincaillerie}>
                            <div className="form-group">
                                <label>Nom</label>
                                <input
                                    type="text"
                                    value={quincaillerieForm.name}
                                    onChange={(e) => setQuincaillerieForm({ ...quincaillerieForm, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Adresse</label>
                                <input
                                    type="text"
                                    value={quincaillerieForm.address}
                                    onChange={(e) => setQuincaillerieForm({ ...quincaillerieForm, address: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Téléphone</label>
                                <input
                                    type="tel"
                                    value={quincaillerieForm.phone}
                                    onChange={(e) => setQuincaillerieForm({ ...quincaillerieForm, phone: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={quincaillerieForm.email}
                                    onChange={(e) => setQuincaillerieForm({ ...quincaillerieForm, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowQuincaillerieModal(false)}>Annuler</button>
                                <button type="submit" className="btn-primary">Créer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Admin Modal */}
            {showAdminModal && (
                <div className="modal-overlay" onClick={() => setShowAdminModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Créer un Administrateur</h2>
                            <button onClick={() => setShowAdminModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateAdmin}>
                            <div className="form-group">
                                <label>Nom</label>
                                <input
                                    type="text"
                                    value={adminForm.name}
                                    onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={adminForm.email}
                                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Mot de passe</label>
                                <input
                                    type="password"
                                    value={adminForm.password}
                                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowAdminModal(false)}>Annuler</button>
                                <button type="submit" className="btn-primary">Créer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Toast Notifications */}
            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default AdminPanel;
