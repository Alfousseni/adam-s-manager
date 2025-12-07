import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../common/Icon';
import './BottomNav.css';

interface NavItem {
    path: string;
    label: string;
    icon: string;
}

const BottomNav: React.FC = () => {
    const location = useLocation();

    const navItems: NavItem[] = [
        { path: '/', label: 'Accueil', icon: 'dashboard' },
        { path: '/products', label: 'Produits', icon: 'products' },
        { path: '/sales', label: 'Ventes', icon: 'sales' },
        { path: '/customers', label: 'Clients', icon: 'customers' },
        { path: '/sales-history', label: 'Historique', icon: 'clipboard' }
    ];

    return (
        <nav className="bottom-nav">
            <div className="bottom-nav-container">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
                        >
                            <div className="bottom-nav-icon">
                                <Icon name={item.icon} size={24} />
                            </div>
                            <span className="bottom-nav-label">{item.label}</span>
                            {isActive && <div className="bottom-nav-indicator"></div>}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};

export default BottomNav;
