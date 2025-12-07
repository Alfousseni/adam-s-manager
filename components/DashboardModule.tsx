import React from 'react';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight } from 'lucide-react';

export const DashboardModule: React.FC = () => {
  const stats = [
    { title: 'Chiffre d\'Affaires', value: '12 450 €', icon: DollarSign, color: 'bg-green-500', trend: '+12%' },
    { title: 'Commandes', value: '45', icon: ShoppingBag, color: 'bg-brand-orange', trend: '+5%' },
    { title: 'Nouveaux Clients', value: '12', icon: Users, color: 'bg-blue-500', trend: '+18%' },
    { title: 'Panier Moyen', value: '85 €', icon: TrendingUp, color: 'bg-purple-500', trend: '-2%' },
  ];

  return (
    <div className="p-6 h-full overflow-y-auto custom-scrollbar">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-brand-navy">Tableau de Bord</h2>
        <p className="text-gray-500">Aperçu de l'activité du jour</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10 text-${stat.color.replace('bg-', '')}`}>
                <stat.icon className={`w-6 h-6 text-white bg-${stat.color.replace('bg-', '')} rounded p-1`} />
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded bg-green-100 text-green-700 flex items-center`}>
                {stat.trend} <ArrowUpRight className="w-3 h-3 ml-1" />
              </span>
            </div>
            <h3 className="text-gray-500 text-sm font-medium">{stat.title}</h3>
            <p className="text-2xl font-bold text-brand-navy mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Section (Simulated with CSS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-brand-navy mb-6">Ventes de la semaine</h3>
          <div className="h-64 flex items-end justify-between space-x-2 px-2">
            {[40, 65, 30, 85, 50, 90, 75].map((h, i) => (
              <div key={i} className="flex flex-col items-center flex-1 group">
                <div 
                  className="w-full bg-brand-orange opacity-80 rounded-t-sm group-hover:opacity-100 transition-all duration-300 relative"
                  style={{ height: `${h}%` }}
                >
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-brand-navy text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {h * 10}€
                  </div>
                </div>
                <span className="text-xs text-gray-400 mt-2">
                  {['L', 'M', 'M', 'J', 'V', 'S', 'D'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-brand-navy mb-4">Produits Populaires</h3>
          <div className="space-y-4">
            {[
              { name: 'Ciment Portland', sales: 85, color: 'bg-blue-500' },
              { name: 'Peinture Blanche', sales: 65, color: 'bg-green-500' },
              { name: 'Clous Acier', sales: 45, color: 'bg-yellow-500' },
              { name: 'Marteau Pro', sales: 30, color: 'bg-red-500' },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{item.name}</span>
                  <span className="text-gray-500">{item.sales}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full ${item.color}`} style={{ width: `${item.sales}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};