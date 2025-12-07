import React from 'react';
import { Plus } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd }) => {
  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden group cursor-pointer flex flex-row md:flex-col h-28 md:h-full"
      onClick={() => onAdd(product)}
    >
      {/* Image: Petite à gauche sur mobile, Grande en haut sur Desktop */}
      <div className="relative w-28 md:w-full md:h-32 bg-gray-100 flex-shrink-0">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
        />
        {/* Stock badge: Hidden on small mobile to save space, visible on desktop */}
        <div className="hidden md:block absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded text-xs font-semibold text-brand-navy shadow-sm">
          {product.stock}
        </div>
      </div>
      
      {/* Content */}
      <div className="p-3 flex flex-col flex-1 justify-between md:justify-start">
        <div>
          <div className="flex justify-between items-start">
            <div className="text-[10px] text-brand-orange font-medium uppercase tracking-wider">{product.category}</div>
            {/* Mobile stock indicator */}
            <div className="md:hidden text-[10px] text-gray-400">{product.stock} en stock</div>
          </div>
          <h3 className="text-sm font-semibold text-brand-navy line-clamp-2 leading-tight mb-1">{product.name}</h3>
        </div>
        
        <div className="flex items-center justify-between mt-1 md:mt-2 md:pt-2 md:border-t border-gray-100">
          <span className="text-base md:text-lg font-bold text-gray-900">{product.price.toFixed(2)} €</span>
          <button 
            className="p-2 rounded-lg bg-brand-bg text-brand-navy hover:bg-brand-orange hover:text-white transition-colors duration-200 shadow-sm"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product);
            }}
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};