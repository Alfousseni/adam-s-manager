import React from 'react';
import Icon from '../common/Icon';
import { useTheme } from '../../contexts/ThemeContext';
import './Header.css';

interface HeaderProps {
    onMenuClick?: () => void;
}

import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
    const { theme, toggleTheme } = useTheme();
    const { currentQuincaillerie } = useAuth();
    const navigate = useNavigate();

    return (
        <header className="header">
            <div className="header-left">
                <button className="menu-toggle" onClick={onMenuClick}>
                    <Icon name="menu" size={24} />
                </button>
                <div className="header-title">
                    <h1 className="page-title">{currentQuincaillerie?.name || "Adam's Manager"}</h1>
                    <p className="page-subtitle">{currentQuincaillerie ? 'Quincaillerie' : 'Application de gestion'}</p>
                </div>
            </div>

            <div className="header-right">
                <button
                    className="header-btn theme-btn"
                    onClick={toggleTheme}
                    title={`Passer en mode ${theme === 'light' ? 'sombre' : 'clair'}`}
                >
                    <Icon name={theme === 'light' ? 'moon' : 'sun'} size={20} />
                </button>

                <button
                    className="header-btn"
                    onClick={() => navigate('/settings')}
                    title="Paramètres"
                >
                    <Icon name="settings" size={20} />
                </button>
            </div>
        </header>
    );
};

export default Header;
