import React, { useState } from 'react';
import { Hammer, Lock, User } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      onLogin();
    } else {
      setError('Identifiants incorrects (Essayez admin/admin)');
    }
  };

  return (
    <div className="min-h-screen bg-brand-navy flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-brand-bg p-8 text-center border-b border-gray-200">
          <div className="inline-flex bg-brand-orange p-3 rounded-xl mb-4 shadow-lg">
            <Hammer className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-brand-navy">Bienvenue chez <span className="text-brand-orange">Adam'S</span></h1>
          <p className="text-gray-500 mt-2 text-sm">Système de Gestion Quincaillerie</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm text-center border border-red-100">
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Identifiant</label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none transition-all"
                placeholder="Ex: admin"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none transition-all"
                placeholder="Ex: admin"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-brand-navy text-white font-bold py-3 rounded-lg hover:bg-brand-text transition-colors shadow-lg transform active:scale-[0.98]"
          >
            Se Connecter
          </button>
        </form>
        
        <div className="bg-gray-50 p-4 text-center text-xs text-gray-400 border-t border-gray-100">
          © 2024 Adam'S Hardware Manager v1.0
        </div>
      </div>
    </div>
  );
};