import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  Hammer,
  X
} from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, onClose, onLogout }) => {
  
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: ViewState.POS, label: 'Point de Vente', icon: ShoppingCart },
    { id: ViewState.STOCK, label: 'Stock / Produits', icon: Package },
    { id: ViewState.CLIENTS, label: 'Clients', icon: Users },
    { id: ViewState.REPORTS, label: 'Rapports', icon: BarChart3 },
    { id: ViewState.SETTINGS, label: 'Paramètres', icon: Settings },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={onClose}
        ></div>
      )}

      <aside className={`fixed left-0 top-0 h-full w-64 bg-brand-navy text-white flex flex-col shadow-xl z-30 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Brand Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-700">
          <div className="flex items-center">
            <div className="bg-brand-orange p-1.5 rounded-lg mr-3">
              <Hammer className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-wide">ADAM<span className="text-brand-orange">'S</span></h1>
          </div>
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeView(item.id);
                  onClose();
                }}
                className={`w-full flex items-center px-3 py-3 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-brand-orange text-white shadow-md' 
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
              >
                <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer User Profile */}
        <div className="p-4 border-t border-gray-700">
          <button 
            onClick={onLogout}
            className="flex items-center w-full px-3 py-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
};