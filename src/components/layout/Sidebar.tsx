import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Icon from '../common/Icon';
import logoImg from '../../assets/images/im.png';
import './Sidebar.css';

interface NavItem {
    path: string;
    label: string;
    icon: string;
}

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
    const location = useLocation();
    const { currentUser, signOut } = useAuth();

    const getNavItems = (): NavItem[] => {
        if (currentUser?.role === 'ADMIN_GENERAL') {
            return [
                { path: '/', label: 'Administration', icon: 'dashboard' },
                { path: '/settings', label: 'Paramètres', icon: 'settings' }
            ];
        }

        return [
            { path: '/', label: 'Dashboard', icon: 'dashboard' },
            { path: '/products', label: 'Produits', icon: 'products' },
            { path: '/sales', label: 'Caisse / Vente', icon: 'sales' },
            { path: '/sales-history', label: 'Historique', icon: 'clipboard' },
            { path: '/inventory', label: 'Stock', icon: 'box' },
            { path: '/customers', label: 'Clients', icon: 'customers' },
            { path: '/suppliers', label: 'Fournisseurs', icon: 'suppliers' },
            { path: '/reports', label: 'Rapports', icon: 'reports' },
            { path: '/settings', label: 'Paramètres', icon: 'settings' }
        ];
    };

    const navItems = getNavItems();

    const handleLinkClick = () => {
        // Close sidebar on mobile when clicking a link
        if (onClose) {
            onClose();
        }
    };

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            {/* Logo/Brand */}
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <img
                        src={logoImg}
                        alt="Adam's Manager"
                        className="logo-image-sidebar"
                    />
                    <div className="logo-text">
                        <h2>Adam's Manager</h2>
                        <p className="logo-subtitle">Quincaillerie</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                <ul className="nav-list">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <li key={item.path} className="nav-item">
                                <Link
                                    to={item.path}
                                    className={`nav-link ${isActive ? 'active' : ''}`}
                                    onClick={handleLinkClick}
                                >
                                    <span className="nav-icon">
                                        <Icon name={item.icon} size={20} />
                                    </span>
                                    <span className="nav-label">{item.label}</span>
                                    {isActive && <span className="active-indicator"></span>}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User Section */}
            <div className="sidebar-footer">
                <div className="user-profile">
                    <div className="user-avatar">
                        <Icon name="user" size={20} />
                    </div>
                    <div className="user-info">
                        <p className="user-name">{currentUser?.name || 'Utilisateur'}</p>
                        <p className="user-role">{currentUser?.role || 'Membre'}</p>
                    </div>
                </div>
                <button
                    className="logout-button"
                    onClick={() => signOut()}
                    title="Se déconnecter"
                >
                    <Icon name="logout" size={20} />
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
