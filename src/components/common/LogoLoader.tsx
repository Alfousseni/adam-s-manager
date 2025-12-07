import React from 'react';
import logoImg from '../../assets/images/im.png';
import './LogoLoader.css';

interface LogoLoaderProps {
    fullScreen?: boolean;
    size?: number;
    text?: string;
}

const LogoLoader: React.FC<LogoLoaderProps> = ({ fullScreen = false, size = 80, text }) => {
    return (
        <div className={`logo-loader-container ${fullScreen ? 'full-screen' : ''}`}>
            <img
                src={logoImg}
                alt="Chargement..."
                className="logo-loader"
                style={{ width: size, height: size }}
            />
            {text && <p className="logo-loader-text">{text}</p>}
        </div>
    );
};

export default LogoLoader;
