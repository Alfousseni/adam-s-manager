import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ProductService } from '../services/productService';
import { Product, PRODUCT_CATEGORIES } from '../types/product';
import ProductModal from '../components/products/ProductModal';
import Icon from '../components/common/Icon';
import Toast from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import './Products.css';

const Products: React.FC = () => {
    const { currentUser } = useAuth();
    const { toasts, showToast, removeToast } = useToast();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // Initial Load
    useEffect(() => {
        loadProducts();
    }, [currentUser]);

    const loadProducts = async () => {
        if (!currentUser?.quincaillerieId) return;

        try {
            setLoading(true);
            const data = await ProductService.getProductsByQuincaillerie(currentUser.quincaillerieId);
            setProducts(data);
        } catch (error) {
            console.error(error);
            showToast('Erreur lors du chargement des produits', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Handlers
    const handleOpenAddModal = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSaveProduct = async (productData: Partial<Product>) => {
        if (!currentUser?.quincaillerieId) return;

        try {
            if (editingProduct && editingProduct.id) {
                // Edit
                await ProductService.updateProduct(editingProduct.id, productData);
                showToast('Produit mis à jour avec succès', 'success');
            } else {
                // Create
                await ProductService.addProduct({
                    ...productData as any, // Cast to avoid TS strictness on optional types during creation
                    quincaillerieId: currentUser.quincaillerieId
                });
                showToast('Produit créé avec succès', 'success');
            }
            loadProducts(); // Refresh list
        } catch (error) {
            console.error(error);
            showToast('Erreur lors de la sauvegarde', 'error');
            throw error; // Re-throw for modal to handle loading state if needed
        }
    };

    const handleDeleteProduct = async (id: string | undefined) => {
        if (!id) return;
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;

        try {
            await ProductService.deleteProduct(id);
            showToast('Produit supprimé', 'success');
            setProducts(prev => prev.filter(p => p.id !== id));
        } catch (error) {
            console.error(error);
            showToast('Erreur lors de la suppression', 'error');
        }
    };

    // Filtering
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const getStockBadgeClass = (stock: number, min: number) => {
        if (stock === 0) return 'badge-stock-out';
        if (stock <= min) return 'badge-stock-low';
        return 'badge-stock-ok';
    };

    const getStockLabel = (stock: number, min: number) => {
        if (stock === 0) return 'Rupture';
        if (stock <= min) return 'Faible';
        return 'En Stock';
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Produits</h1>
                    <p className="page-subtitle">Gérez votre catalogue</p>
                </div>
                <button className="btn-primary" onClick={handleOpenAddModal}>
                    <Icon name="plus" size={20} />
                    <span>Nouveau Produit</span>
                </button>
            </div>

            <div className="filters-bar">
                <div className="search-input-container">
                    <span className="search-icon"><Icon name="search" size={18} /></span>
                    <input
                        type="text"
                        placeholder="Rechercher un produit..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <select
                    className="filter-select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="All">Toutes les catégories</option>
                    {PRODUCT_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
            </div>

            <div className="products-table-container">
                {products.length === 0 && !loading ? (
                    <div className="empty-state">
                        <Icon name="box" size={48} />
                        <h3>Aucun produit</h3>
                        <p>Commencez par ajouter votre premier produit.</p>
                    </div>
                ) : (
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Catégorie</th>
                                <th>Prix</th>
                                <th>Stock</th>
                                <th>Unité</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map(product => (
                                <tr key={product.id}>
                                    <td>
                                        <div className="product-cell">
                                            <div className="product-avatar">
                                                {product.imageUrl ? (
                                                    <img src={product.imageUrl} alt={product.name} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                                ) : (
                                                    <span>{product.name.substring(0, 2).toUpperCase()}</span>
                                                )}
                                            </div>
                                            <div className="product-info">
                                                <h3>{product.name}</h3>
                                                {product.minStock > 0 && product.stock <= product.minStock && (
                                                    <p style={{ color: 'var(--warning-color)' }}>Stock bas: {product.minStock}</p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td>{product.category}</td>
                                    <td><strong>{product.price.toLocaleString()} FCFA</strong></td>
                                    <td>
                                        <span className={`badge ${getStockBadgeClass(product.stock, product.minStock)}`}>
                                            {product.stock} • {getStockLabel(product.stock, product.minStock)}
                                        </span>
                                    </td>
                                    <td>{product.unit}</td>
                                    <td>
                                        <div className="actions-cell">
                                            <button
                                                className="btn-icon"
                                                onClick={() => handleOpenEditModal(product)}
                                                title="Modifier"
                                            >
                                                <Icon name="edit" size={18} />
                                            </button>
                                            <button
                                                className="btn-icon delete"
                                                onClick={() => handleDeleteProduct(product.id)}
                                                title="Supprimer"
                                            >
                                                <Icon name="trash" size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            <ProductModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={handleSaveProduct}
                initialData={editingProduct}
            />

            {/* Toast Notifications */}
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

export default Products;
