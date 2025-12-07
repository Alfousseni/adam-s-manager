import React, { useState, useMemo } from 'react';
import { Search, Filter, ShoppingCart, ChevronLeft } from 'lucide-react';
import { Product, CartItem } from '../types';
import { TAX_RATE } from '../constants';
import { ProductCard } from './ProductCard';
import { Cart } from './Cart';

interface POSModuleProps {
  products: Product[];
}

export const POSModule: React.FC<POSModuleProps> = ({ products }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tout');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  // Derive unique categories dynamically from current products
  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ['Tout', ...cats];
  }, [products]);

  // Filter products based on search and category
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Tout' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, products]);

  const cartTotal = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    return subtotal + (subtotal * TAX_RATE);
  }, [cartItems]);

  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Cart Handlers
  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.id === id) {
          const newQuantity = item.quantity + delta;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
        }
        return item;
      });
    });
  };

  const handleRemoveItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-4rem)] overflow-hidden relative">
      {/* LEFT SIDE: PRODUCT LIST (Full on mobile, 65% on desktop) */}
      <div className={`w-full md:w-[65%] flex flex-col bg-[#F4F6F8] p-3 md:p-6 md:pr-3 h-full overflow-hidden ${isMobileCartOpen ? 'hidden md:flex' : 'flex'}`}>
        
        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 space-y-3 md:space-y-0">
          <div className="relative w-full md:flex-1 md:max-w-md">
            <input
              type="text"
              placeholder="Rechercher..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange/50 shadow-sm bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
          </div>

          <div className="flex space-x-2 w-full md:w-auto md:ml-4 overflow-x-auto pb-1 custom-scrollbar no-scrollbar">
             {categories.map(cat => (
               <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0
                  ${selectedCategory === cat 
                    ? 'bg-brand-navy text-white shadow-md' 
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
               >
                 {cat}
               </button>
             ))}
          </div>
        </div>

        {/* Grid / List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pb-24 md:pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAdd={handleAddToCart} 
              />
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
                <Filter className="w-12 h-12 mb-2 opacity-50" />
                <p>Aucun produit trouvé.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: CART (Desktop: 35%, Mobile: Toggleable overlay/full view) */}
      <div className={`w-full md:w-[35%] h-full md:pl-0 bg-white md:relative ${isMobileCartOpen ? 'flex flex-col fixed inset-0 z-40' : 'hidden md:flex'}`}>
        <Cart 
          items={cartItems} 
          onUpdateQuantity={handleUpdateQuantity} 
          onRemoveItem={handleRemoveItem}
          onClear={handleClearCart}
          onCloseMobile={() => setIsMobileCartOpen(false)}
        />
      </div>

      {/* MOBILE "NOTCH" / LATERAL CART BUTTON */}
      {!isMobileCartOpen && (
        <button 
          onClick={() => setIsMobileCartOpen(true)}
          className="md:hidden fixed right-0 top-1/2 transform -translate-y-1/2 bg-brand-orange text-white p-3 py-4 rounded-l-2xl shadow-2xl z-30 flex flex-col items-center gap-2 hover:bg-brand-orangeHover transition-all active:scale-95 border-l-2 border-white/20"
          style={{ boxShadow: '-4px 0 15px rgba(230, 126, 34, 0.4)' }}
        >
          <div className="relative">
            <ShoppingCart className="w-6 h-6" />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-white text-brand-orange text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </div>
          <div className="writing-vertical-lr text-xs font-bold tracking-wider rotate-180 uppercase">
            Panier
          </div>
          <ChevronLeft className="w-4 h-4 mt-1" />
        </button>
      )}
    </div>
  );
};