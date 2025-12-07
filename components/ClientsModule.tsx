import React from 'react';
import { Search, Mail, Phone, Calendar, UserPlus } from 'lucide-react';
import { Client } from '../types';

interface ClientsModuleProps {
  clients: Client[];
}

export const ClientsModule: React.FC<ClientsModuleProps> = ({ clients }) => {
  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-brand-navy">Clients</h2>
          <p className="text-gray-500">Base de données clients CRM</p>
        </div>
        <button className="bg-brand-orange hover:bg-brand-orangeHover text-white px-4 py-2 rounded-lg flex items-center transition-colors">
          <UserPlus className="w-4 h-4 mr-2" />
          Nouveau Client
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto custom-scrollbar pb-20">
        {clients.map(client => (
          <div key={client.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-full bg-brand-navy text-white flex items-center justify-center font-bold text-lg">
                {client.name.substring(0, 2).toUpperCase()}
              </div>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">Actif</span>
            </div>
            
            <h3 className="text-lg font-bold text-brand-navy mb-1">{client.name}</h3>
            <p className="text-xs text-gray-400 mb-4">ID: #{client.id}</p>
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2 text-gray-400" />
                {client.email}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-2 text-gray-400" />
                {client.phone}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                Dernière visite: {client.lastVisit}
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
              <span className="text-sm text-gray-500">Total dépensé</span>
              <span className="font-bold text-brand-orange">{client.totalSpent.toFixed(2)} €</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};