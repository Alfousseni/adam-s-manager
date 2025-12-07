import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: '📊' },
        { path: '/products', label: 'Produits', icon: '📦' },
        { path: '/sales', label: 'Ventes', icon: '💰' },
        { path: '/inventory', label: 'Stock', icon: '📈' },
        { path: '/customers', label: 'Clients', icon: '👥' },
        { path: '/reports', label: 'Rapports', icon: '📄' }
    ];

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <h1>🛠️ Adam's Manager</h1>
            </div>

            <ul className="navbar-menu">
                {navItems.map((item) => (
                    <li key={item.path}>
                        <Link
                            to={item.path}
                            className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span className="nav-label">{item.label}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="navbar-user">
                <button className="btn-icon">👤</button>
                <button className="btn-icon">🔔</button>
                <button className="btn-icon">⚙️</button>
            </div>
        </nav>
    );
};

export default Navbar;
