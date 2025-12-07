import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ProductService } from '../services/productService';
import { InventoryService } from '../services/inventoryService';
import { Product } from '../types/product';
import { InventoryMovement, MovementType } from '../types/inventory';
import Icon from '../components/common/Icon';
import Toast from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import './Inventory.css';

interface StockAction {
    productId: string;
    productName: string;
    type: MovementType;
}

const Inventory: React.FC = () => {
    const { currentUser } = useAuth();
    const { toasts, showToast, removeToast } = useToast();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Action Modal State
    const [actionModalOpen, setActionModalOpen] = useState(false);
    const [currentAction, setCurrentAction] = useState<StockAction | null>(null);
    const [actionQuantity, setActionQuantity] = useState<number>(1);
    const [actionReason, setActionReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // History Modal State
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [selectedProductHistory, setSelectedProductHistory] = useState<InventoryMovement[]>([]);
    const [historyProductName, setHistoryProductName] = useState('');

    useEffect(() => {
        loadData();
    }, [currentUser]);

    const loadData = async () => {
        if (!currentUser?.quincaillerieId) return;
        setLoading(true);
        try {
            const data = await ProductService.getProductsByQuincaillerie(currentUser.quincaillerieId);
            setProducts(data);
        } catch (error) {
            console.error(error);
            showToast('Erreur chargement stock', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAction = (product: Product, type: MovementType) => {
        setCurrentAction({
            productId: product.id,
            productName: product.name,
            type
        });
        setActionQuantity(1);
        setActionReason('');
        setActionModalOpen(true);
    };

    const handleConfirmAction = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentAction || !currentUser) return;

        setIsSubmitting(true);
        try {
            await InventoryService.addMovement(
                currentUser.quincaillerieId,
                currentAction.productId,
                currentAction.type,
                actionQuantity,
                currentUser.uid,
                currentAction.productName,
                actionReason
            );

            showToast('Mouvement enregistré', 'success');
            setActionModalOpen(false);
            loadData(); // Refresh stock display
        } catch (error) {
            console.error(error);
            showToast('Erreur enregistrement', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleViewHistory = async (product: Product) => {
        setHistoryProductName(product.name);
        setHistoryModalOpen(true);
        try {
            const history = await InventoryService.getProductMovements(product.id!);
            setSelectedProductHistory(history);
        } catch (error) {
            console.error(error);
        }
    };

    const getStockStatus = (stock: number, minStock: number = 5) => {
        if (stock <= 0) return { label: 'Rupture', class: 'stock-crit' };
        if (stock <= minStock) return { label: 'Faible', class: 'stock-low' };
        return { label: 'OK', class: 'stock-ok' };
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">Gestion de Stock</h1>
                <p className="page-subtitle">Suivez vos entrées et sorties de marchandises</p>
            </div>

            <div className="inventory-stats">
                <div className="stat-card">
                    <span className="stat-value">{products.length}</span>
                    <span className="stat-label">Références</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value" style={{ color: 'var(--danger-color)' }}>
                        {products.filter(p => p.stock <= 5).length}
                    </span>
                    <span className="stat-label">Stock Faible</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value">
                        {products.reduce((acc, p) => acc + p.stock, 0)}
                    </span>
                    <span className="stat-label">Unités total</span>
                </div>
            </div>

            <div className="filters-bar" style={{ marginBottom: '20px', padding: '10px', background: 'var(--bg-card)', borderRadius: '8px' }}>
                <div className="search-input-container">
                    <span className="search-icon"><Icon name="search" size={18} /></span>
                    <input
                        type="text"
                        placeholder="Rechercher un produit..."
                        className="search-input"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="inventory-table-container" style={{ background: 'var(--bg-card)', borderRadius: '12px', overflow: 'hidden' }}>
                <table className="inventory-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'var(--bg-tertiary)' }}>
                        <tr>
                            <th style={{ padding: '15px', textAlign: 'left' }}>Produit</th>
                            <th style={{ padding: '15px', textAlign: 'left' }}>Stock Actuel</th>
                            <th style={{ padding: '15px', textAlign: 'left' }}>État</th>
                            <th style={{ padding: '15px', textAlign: 'right' }}>Actions Rapides</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(product => {
                            const status = getStockStatus(product.stock);
                            return (
                                <tr key={product.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '15px' }}>
                                        <strong>{product.name}</strong>
                                    </td>
                                    <td style={{ padding: '15px', fontSize: '1.1rem' }}>
                                        {product.stock} <small>{product.unit}</small>
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <span className={`stock-badge ${status.class}`}>{status.label}</span>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                            <button
                                                className="btn-secondary"
                                                onClick={() => handleViewHistory(product)}
                                                title="Historique"
                                            >
                                                <Icon name="box" size={16} />
                                            </button>
                                            <button
                                                className="btn-secondary"
                                                style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
                                                onClick={() => handleOpenAction(product, 'ADJUSTMENT')}
                                                title="Perte / Sortie"
                                            >
                                                -
                                            </button>
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleOpenAction(product, 'RESTOCK')}
                                                title="Approvisionnement"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {filteredProducts.length === 0 && (
                    <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                        Aucun produit trouvé.
                    </div>
                )}
            </div>

            {/* ACTION MODAL */}
            {actionModalOpen && currentAction && (
                <div className="modal-overlay" onClick={() => setActionModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>
                                {currentAction.type === 'RESTOCK' ? 'Approvisionnement' : 'Sortie de Stock'}
                            </h2>
                            <button className="close-button" onClick={() => setActionModalOpen(false)}>
                                <Icon name="close" size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleConfirmAction} style={{ padding: '20px' }}>
                            <p style={{ marginBottom: '20px' }}>
                                Produit : <strong>{currentAction.productName}</strong>
                            </p>

                            <div className="form-group">
                                <label>Quantité</label>
                                <input
                                    type="number"
                                    min="1"
                                    className="form-control"
                                    value={actionQuantity}
                                    onChange={e => setActionQuantity(parseInt(e.target.value))}
                                    autoFocus
                                />
                            </div>

                            <div className="form-group" style={{ marginTop: '15px' }}>
                                <label>Motif (Optionnel)</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder={currentAction.type === 'RESTOCK' ? "Ex: Livraison Fournisseur" : "Ex: Perte, Casse, Vol..."}
                                    value={actionReason}
                                    onChange={e => setActionReason(e.target.value)}
                                />
                            </div>

                            <div className="modal-footer" style={{ marginTop: '20px' }}>
                                <button type="button" className="btn-secondary" onClick={() => setActionModalOpen(false)}>Annuler</button>
                                <button
                                    type="submit"
                                    className={currentAction.type === 'RESTOCK' ? 'btn-primary' : 'btn-danger'}
                                >
                                    Valider
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* HISTORY MODAL */}
            {historyModalOpen && (
                <div className="modal-overlay" onClick={() => setHistoryModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ width: '600px', maxWidth: '95%' }}>
                        <div className="modal-header">
                            <h2>Historique : {historyProductName}</h2>
                            <button className="close-button" onClick={() => setHistoryModalOpen(false)}>
                                <Icon name="close" size={24} />
                            </button>
                        </div>
                        <div style={{ padding: '20px', maxHeight: '60vh', overflowY: 'auto' }}>
                            {selectedProductHistory.length === 0 ? (
                                <p>Aucun mouvement enregistré.</p>
                            ) : (
                                selectedProductHistory.map(move => (
                                    <div key={move.id} className="movement-row">
                                        <div>
                                            <div style={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                                                {move.createdAt ? new Date(move.createdAt).toLocaleDateString() + ' ' + new Date(move.createdAt).toLocaleTimeString() : '-'}
                                            </div>
                                            <div>{move.reason || (move.type === 'SALE' ? 'Vente' : 'Autre')}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div className={`movement-type type-${move.type === 'RESTOCK' || move.type === 'RETURN' ? 'IN' : 'OUT'}`}>
                                                {move.type === 'RESTOCK' || move.type === 'RETURN' ? '+' : '-'}{move.quantity}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                                                Stock: {move.newStock}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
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

export default Inventory;
