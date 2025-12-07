import React from 'react';
import { FileText, Download, Filter } from 'lucide-react';
import { Sale } from '../types';

interface ReportsModuleProps {
  sales: Sale[];
}

export const ReportsModule: React.FC<ReportsModuleProps> = ({ sales }) => {
  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-brand-navy">Rapports & Historique</h2>
          <p className="text-gray-500">Journal des ventes récentes</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center hover:bg-gray-50">
            <Filter className="w-4 h-4 mr-2" />
            Filtrer
          </button>
          <button className="bg-brand-navy text-white px-4 py-2 rounded-lg flex items-center hover:bg-brand-text">
            <Download className="w-4 h-4 mr-2" />
            Exporter CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Réf. Commande</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Articles</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Paiement</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-brand-navy">#{sale.id}</td>
                  <td className="px-6 py-4 text-gray-600">{sale.date}</td>
                  <td className="px-6 py-4 text-gray-600">{sale.itemsCount}</td>
                  <td className="px-6 py-4 text-gray-600">{sale.paymentMethod}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      sale.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {sale.status === 'Completed' ? 'Terminé' : 'Remboursé'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-gray-800">{sale.total.toFixed(2)} €</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};