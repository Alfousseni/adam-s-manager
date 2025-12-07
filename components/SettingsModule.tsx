import React from 'react';
import { Save, User, Store, Bell, Shield } from 'lucide-react';

export const SettingsModule: React.FC = () => {
  return (
    <div className="p-6 h-full overflow-y-auto custom-scrollbar">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-brand-navy">Paramètres</h2>
        <p className="text-gray-500">Configuration de l'application</p>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-brand-navy rounded-lg text-white">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">Informations Magasin</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom du magasin</label>
              <input type="text" defaultValue="Adam'S Hardware" className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-orange" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
              <input type="email" defaultValue="contact@adams.com" className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-orange" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
              <input type="text" defaultValue="+33 1 23 45 67 89" className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-orange" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
              <input type="text" defaultValue="12 Rue du Commerce, Paris" className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-orange" />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-brand-orange rounded-lg text-white">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">Système & Sécurité</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">Taux de TVA par défaut</p>
                <p className="text-xs text-gray-500">Appliqué à tous les nouveaux produits</p>
              </div>
              <input type="number" defaultValue="20" className="w-20 border rounded px-2 py-1 text-center" />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">Devise</p>
              </div>
              <select className="border rounded px-2 py-1 bg-white">
                <option>EUR (€)</option>
                <option>USD ($)</option>
                <option>GBP (£)</option>
              </select>
            </div>
            
             <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">Mode Sauvegarde Auto</p>
              </div>
              <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                <input type="checkbox" checked readOnly className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer bg-brand-orange right-0 border-brand-orange"/>
                <label className="toggle-label block overflow-hidden h-5 rounded-full bg-orange-200 cursor-pointer"></label>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
             <button className="bg-brand-navy text-white px-6 py-3 rounded-lg flex items-center shadow-lg hover:bg-brand-text font-medium">
               <Save className="w-4 h-4 mr-2" />
               Enregistrer les modifications
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};