import React from 'react';
import { Search, Bell, User, Menu } from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
      
      <div className="flex items-center flex-1 max-w-xl">
        {/* Mobile Menu Button */}
        <button 
          onClick={onMenuClick}
          className="mr-4 p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 md:hidden"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Search Bar */}
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-brand-orange focus:border-brand-orange sm:text-sm transition duration-150 ease-in-out"
            placeholder="Rechercher (Commandes, Clients, Articles)..."
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center space-x-2 md:space-x-4">
        <button className="p-2 rounded-full text-gray-500 hover:bg-gray-100 relative">
          <Bell className="w-6 h-6" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-brand-orange rounded-full border-2 border-white"></span>
        </button>
        
        <div className="flex items-center space-x-3 pl-2 md:pl-4 border-l border-gray-200">
          <div className="flex flex-col text-right hidden md:block">
            <span className="text-sm font-semibold text-gray-800">Jean Bâtisseur</span>
            <span className="text-xs text-gray-500">Gérant</span>
          </div>
          <div className="h-9 w-9 rounded-full bg-brand-navy flex items-center justify-center text-white shadow-sm ring-2 ring-gray-100 cursor-pointer">
            <User className="w-5 h-5" />
          </div>
        </div>
      </div>
    </header>
  );
};