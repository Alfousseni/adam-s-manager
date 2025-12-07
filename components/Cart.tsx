import React from 'react';
import { Trash2, Minus, Plus, ShoppingBag, CreditCard, ArrowLeft, X } from 'lucide-react';
import { CartItem } from '../types';
import { TAX_RATE } from '../constants';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
  onCloseMobile?: () => void;
}

export const Cart: React.FC<CartProps> = ({ items, onUpdateQuantity, onRemoveItem, onClear, onCloseMobile }) => {
  
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  return (
    <div className="h-full flex flex-col bg-white md:border-l border-gray-200 shadow-xl">
      {/* Header */}
      <div className="p-4 md:p-5 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center text-brand-navy">
          {onCloseMobile && (
            <button onClick={onCloseMobile} className="mr-3 md:hidden p-2 rounded-full hover:bg-gray-200 active:bg-gray-300 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
          )}
          <ShoppingBag className="w-5 h-5 mr-2 text-brand-orange hidden md:block" />
          <h2 className="font-bold text-lg">Panier ({items.reduce((acc, i) => acc + i.quantity, 0)})</h2>
        </div>
        <button 
          onClick={onClear}
          className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 transition-colors"
          disabled={items.length === 0}
        >
          Vider
        </button>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4 opacity-60">
            <div className="bg-gray-100 p-6 rounded-full">
                <ShoppingBag className="w-12 h-12" />
            </div>
            <div className="text-center">
                <p className="font-medium text-lg text-gray-600">Le panier est vide</p>
                <p className="text-sm">Touchez les produits pour les ajouter</p>
            </div>
            {onCloseMobile && (
                <button 
                    onClick={onCloseMobile} 
                    className="mt-4 px-6 py-2 bg-brand-navy text-white rounded-lg md:hidden"
                >
                    Retour aux produits
                </button>
            )}
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex flex-col p-3 bg-white rounded-xl border border-gray-100 shadow-sm group">
              
              {/* Top Row: Image + Name + Delete */}
              <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover border border-gray-100 bg-gray-50 flex-shrink-0" />
                    <div className="min-w-0">
                        <h4 className="text-sm font-bold text-brand-navy truncate pr-2">{item.name}</h4>
                        <div className="text-xs text-gray-500">{item.price.toFixed(2)} € / unit</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => onRemoveItem(item.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
              </div>

              {/* Bottom Row: Controls + Total Price */}
              <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                <div className="flex items-center bg-white rounded-md border border-gray-200 shadow-sm">
                  <button 
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 rounded-l-md transition-colors active:bg-gray-200"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-brand-navy">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-brand-orange rounded-r-md transition-colors active:bg-gray-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="font-bold text-brand-navy text-base">
                    {(item.price * item.quantity).toFixed(2)} €
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Calculations Section */}
      <div className="p-5 bg-gray-50 border-t border-gray-200 space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Sous-total</span>
          <span className="font-medium">{subtotal.toFixed(2)} €</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>TVA ({(TAX_RATE * 100).toFixed(0)}%)</span>
          <span className="font-medium">{tax.toFixed(2)} €</span>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-gray-200 mt-2">
          <span className="text-base font-bold text-brand-navy">Total à payer</span>
          <span className="text-2xl font-bold text-brand-orange">{total.toFixed(2)} €</span>
        </div>
      </div>

      {/* Checkout Button */}
      <div className="p-4 bg-white border-t border-gray-200 mb-safe-bottom">
        <button 
          className="w-full bg-brand-navy hover:bg-brand-text text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={items.length === 0}
        >
          <CreditCard className="w-6 h-6 mr-3" />
          ENCAISSER
        </button>
      </div>
    </div>
  );
};