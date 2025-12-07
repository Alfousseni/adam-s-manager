import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ProductService } from '../services/productService';
import { CustomerService } from '../services/customerService';
import { SaleService } from '../services/saleService';
import { Product } from '../types/product';
import { Customer } from '../types/customer';
import { SaleItem, PaymentMethod } from '../types/sale';
import { useToast } from '../hooks/useToast';
import Icon from '../components/common/Icon';
import Toast from '../components/common/Toast';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { PdfService } from '../services/pdfService';
import './Sales.css';

const Sales: React.FC = () => {
    const { currentUser, currentQuincaillerie } = useAuth();
    const { toasts, showToast, removeToast } = useToast();

    // Data State
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    // Cart State
    const [cart, setCart] = useState<SaleItem[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Mobile UX State
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [lastCompletedSale, setLastCompletedSale] = useState<any>(null); // Type 'any' or 'Sale' if imported

    // Initial Load
    useEffect(() => {
        const loadData = async () => {
            if (!currentUser?.quincaillerieId) return;
            try {
                setLoadingData(true);
                const [productsData, customersData] = await Promise.all([
                    ProductService.getProductsByQuincaillerie(currentUser.quincaillerieId),
                    CustomerService.getCustomersByQuincaillerie(currentUser.quincaillerieId)
                ]);
                setProducts(productsData);
                setCustomers(customersData);
            } catch (error) {
                console.error(error);
                showToast('Erreur chargement données', 'error');
            } finally {
                setLoadingData(false);
            }
        };
        loadData();
    }, [currentUser]);

    // Computed
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = categoryFilter ? p.category === categoryFilter : true;
            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, categoryFilter]);

    const cartTotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.totalPrice, 0);
    }, [cart]);

    const cartCount = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }, [cart]);

    const categories = useMemo(() => {
        return Array.from(new Set(products.map(p => p.category)));
    }, [products]);

    // Cart Actions
    const addToCart = (product: Product) => {
        if (product.stock <= 0) {
            showToast('Produit en rupture de stock', 'warning');
            return;
        }

        setCart(prev => {
            const existingItem = prev.find(item => item.productId === product.id);
            if (existingItem) {
                if (existingItem.quantity >= product.stock) {
                    showToast(`Stock insuffisant (Max: ${product.stock})`, 'warning');
                    return prev;
                }
                const newCart = prev.map(item =>
                    item.productId === product.id
                        ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.unitPrice }
                        : item
                );
                return newCart;
            } else {
                const newCart = [...prev, {
                    productId: product.id,
                    productName: product.name,
                    quantity: 1,
                    unitPrice: product.price,
                    totalPrice: product.price
                }];
                // Auto open cart on mobile for first item? No, user might want to add more.
                // But show handle.
                return newCart;
            }
        });
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => {
            const newCart = prev.filter(item => item.productId !== productId);
            if (newCart.length === 0) setIsCartOpen(false);
            return newCart;
        });
    };

    const updateQuantity = (productId: string, delta: number) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.productId === productId) {
                    const newQty = item.quantity + delta;
                    if (newQty <= 0) return item;

                    const product = products.find(p => p.id === productId);
                    if (product && newQty > product.stock) {
                        showToast(`Stock insuffisant (Max: ${product.stock})`, 'warning');
                        return item;
                    }

                    return { ...item, quantity: newQty, totalPrice: newQty * item.unitPrice };
                }
                return item;
            });
        });
    };

    const handleCheckoutClick = () => {
        if (cart.length === 0) return;
        setIsConfirmOpen(true);
    };

    const confirmCheckout = async () => {
        if (!currentUser?.quincaillerieId) return;

        setIsConfirmOpen(false); // Close confirm modal immediately to show loading or keep it open if you want loading state there.
        // Better: Keep logic here directly or set submitting.

        setIsSubmitting(true);
        try {
            // Find Customer Name
            const currentCustomer = customers.find(c => c.id === selectedCustomer);
            const customerName = currentCustomer
                ? currentCustomer.name
                : (selectedCustomer === 'walk-in' ? 'Client de passage' : null);

            // Get Seller Name
            const sellerName = currentUser.name || currentUser.email || 'Vendeur';

            const saleData = {
                quincaillerieId: currentUser.quincaillerieId,
                sellerId: currentUser.uid,
                sellerName, // Snapshot
                customerId: (selectedCustomer === 'walk-in' || selectedCustomer === '') ? null : selectedCustomer,
                customerName, // Snapshot
                items: cart,
                subTotal: cartTotal,
                discount: 0,
                totalAmount: cartTotal,
                paymentMethod,
                amountPaid: cartTotal
            };

            const saleId = await SaleService.createSale(saleData);

            showToast('Vente enregistrée avec succès !', 'success');

            // Set Last Completed Sale for Receipt Printing
            setLastCompletedSale({
                id: saleId,
                ...saleData,
                createdAt: new Date() // Approximate for immediate receipt
            });

            // Reset state
            setCart([]);
            setSelectedCustomer('');
            setPaymentMethod('CASH');
            setIsCartOpen(false);

            // Reload stocks
            const updatedProducts = await ProductService.getProductsByQuincaillerie(currentUser.quincaillerieId);
            setProducts(updatedProducts);

        } catch (error) {
            console.error(error);
            showToast('Erreur lors de la vente', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getInitials = (name: string) => name.substring(0, 2).toUpperCase();

    return (
        <div className="page-container" style={{ paddingBottom: 0, height: '100vh', overflow: 'hidden', position: 'relative' }}>
            <div className="sales-layout">
                {/* LEFT PANEL: PRODUCTS */}
                <div className="products-section">
                    <div className="pos-header">
                        <div className="pos-search-container">
                            <span className="search-icon" style={{ top: '50%' }}><Icon name="search" size={18} /></span>
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="search-input"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select
                            className="form-control"
                            style={{ minWidth: '150px' }} // Changed to minWidth for full width on mobile
                            value={categoryFilter}
                            onChange={e => setCategoryFilter(e.target.value)}
                        >
                            <option value="">Toutes catégories</option>
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>

                    <div className="products-grid">
                        {loadingData ? (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '20px' }}>Chargement...</div>
                        ) : filteredProducts.length === 0 ? (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '20px', color: 'var(--text-tertiary)' }}>Aucun produit trouvé</div>
                        ) : (
                            filteredProducts.map(product => (
                                <div
                                    key={product.id}
                                    className={`product-card ${product.stock <= 0 ? 'out-of-stock' : ''}`}
                                    onClick={() => addToCart(product)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div className="card-avatar">
                                            {getInitials(product.name)}
                                        </div>
                                        {product.stock <= 5 && product.stock > 0 && (
                                            <span style={{ fontSize: '0.7rem', color: 'orange', fontWeight: 'bold' }}>Bas</span>
                                        )}
                                    </div>
                                    <div className="card-info">
                                        <h4>{product.name}</h4>
                                        <div className="card-price">{product.price.toLocaleString()} F</div>
                                    </div>
                                    <div className="card-stock">
                                        Stock: {product.stock} {product.unit}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* MOBILE CART HANDLE (Right Side) */}
                {cart.length > 0 && !isCartOpen && (
                    <div className="cart-handle" onClick={() => setIsCartOpen(true)}>
                        <div className="handle-badge">{cartCount}</div>
                        <div className="handle-icon"><Icon name="cart" size={24} /></div>
                    </div>
                )}

                {/* BACKDROP FOR MOBILE OVERLAY */}
                <div
                    className={`cart-overlay-backdrop ${isCartOpen ? 'open' : ''}`}
                    onClick={() => setIsCartOpen(false)}
                ></div>

                {/* RIGHT PANEL: CART (Sliding Drawer on Mobile) */}
                <div className={`cart-section ${isCartOpen ? 'open' : ''}`}>
                    <div className="cart-header">
                        <h3>Panier de vente</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span className="badge-count" style={{ background: 'var(--primary-color)', color: 'white' }}>{cartCount}</span>
                            <button className="cart-close-btn" onClick={() => setIsCartOpen(false)}>
                                <Icon name="close" size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="cart-items">
                        {cart.length === 0 ? (
                            <div className="empty-cart-message">
                                <Icon name="cart" size={48} />
                                <p>Le panier est vide</p>
                                <button className="btn-secondary" onClick={() => setIsCartOpen(false)} style={{ marginTop: '10px' }}>Retour aux produits</button>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.productId} className="cart-item">
                                    <div className="cart-item-info">
                                        <h5>{item.productName}</h5>
                                        <small>{item.unitPrice.toLocaleString()} x {item.quantity}</small>
                                    </div>
                                    <div className="cart-item-actions">
                                        <button className="qty-btn" onClick={() => updateQuantity(item.productId, -1)}>-</button>
                                        <span style={{ width: '24px', textAlign: 'center', fontWeight: 'bold' }}>{item.quantity}</span>
                                        <button className="qty-btn" onClick={() => updateQuantity(item.productId, 1)}>+</button>
                                        <button className="trash-btn" onClick={() => removeFromCart(item.productId)}>
                                            <Icon name="trash" size={20} />
                                        </button>
                                    </div>
                                    <div style={{ fontWeight: 'bold', minWidth: '60px', textAlign: 'right' }}>
                                        {item.totalPrice.toLocaleString()}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="cart-footer">
                        <div className="customer-selector">
                            <select
                                className="form-control"
                                value={selectedCustomer}
                                onChange={e => setSelectedCustomer(e.target.value)}
                            >
                                <option value="">Compte client (Optionnel)</option>
                                <option value="walk-in">Client de passage</option>
                                {customers.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="payment-method-selector">
                            {(['CASH', 'MOBILE_MONEY', 'CARD', 'CREDIT'] as PaymentMethod[]).map(method => (
                                <div
                                    key={method}
                                    className={`payment-btn ${paymentMethod === method ? 'active' : ''}`}
                                    onClick={() => setPaymentMethod(method)}
                                >
                                    {method === 'MOBILE_MONEY' ? 'MOBILE' : method === 'CREDIT' ? 'DETTE' : method}
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <span>Total à payer</span>
                            <span style={{ color: 'var(--primary-dark)', fontSize: '1.5rem' }}>{cartTotal.toLocaleString()} FCFA</span>
                        </div>

                        <button
                            className="btn-primary btn-checkout"
                            disabled={cart.length === 0 || isSubmitting}
                            onClick={handleCheckoutClick}
                        >
                            {isSubmitting ? 'Traitement...' : 'VALIDER LA VENTE'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={isConfirmOpen}
                title="Confirmer la vente"
                message={`Montant total: ${cartTotal.toLocaleString()} FCFA. Voulez-vous valider cette vente ?`}
                confirmLabel="Valider et Encaisser"
                onConfirm={confirmCheckout}
                onCancel={() => setIsConfirmOpen(false)}
            />

            {/* Success / Receipt Modal */}
            {lastCompletedSale && (
                <div className="modal-overlay" style={{ zIndex: 10001 }}>
                    <div className="modal-content" style={{ textAlign: 'center', maxWidth: '350px' }}>
                        <div style={{ marginBottom: '20px', color: 'var(--success-color)' }}>
                            <Icon name="check" size={64} />
                        </div>
                        <h3>Vente terminée !</h3>
                        <p style={{ marginBottom: '30px', color: 'var(--text-secondary)' }}>
                            Montant encaissé: <strong>{lastCompletedSale.totalAmount.toLocaleString()} FCFA</strong>
                        </p>

                        <div style={{ display: 'grid', gap: '10px' }}>
                            <button
                                className="btn-primary"
                                onClick={() => PdfService.generateReceipt(
                                    lastCompletedSale,
                                    currentQuincaillerie?.name || "Adam's Manager",
                                    currentQuincaillerie?.address || "Lomé, Togo",
                                    currentQuincaillerie?.phone || ""
                                )}
                            >
                                <Icon name="printer" size={18} /> Imprimer Reçu
                            </button>
                            <button
                                className="btn-secondary"
                                onClick={() => setLastCompletedSale(null)}
                            >
                                Nouvelle Vente
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default Sales;
