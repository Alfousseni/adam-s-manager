import React, { useState, useEffect } from 'react';
import { Product, PRODUCT_CATEGORIES, PRODUCT_UNITS } from '../../types/product';
import Icon from '../common/Icon';
import './ProductModal.css';

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Partial<Product>) => Promise<void>;
    initialData?: Product | null;
}

const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
    const [formData, setFormData] = useState<Partial<Product>>({
        name: '',
        category: PRODUCT_CATEGORIES[0],
        price: 0,
        stock: 0,
        minStock: 5,
        unit: PRODUCT_UNITS[0],
        description: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            // Reset form for new product
            setFormData({
                name: '',
                category: PRODUCT_CATEGORIES[0],
                price: 0,
                stock: 0,
                minStock: 5,
                unit: PRODUCT_UNITS[0],
                description: ''
            });
        }
    }, [initialData, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit(formData);
            onClose();
        } catch (error) {
            console.error("Error submitting form:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Get initials for preview
    const getInitials = () => {
        return formData.name ? formData.name.substring(0, 2).toUpperCase() : '??';
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content product-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{initialData ? 'Modifier le Produit' : 'Nouveau Produit'}</h2>
                    <button className="close-button" onClick={onClose}>
                        <Icon name="close" size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="product-form">
                    <div className="form-group">
                        <label>Nom du produit</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Ex: Ciment 50kg, Marteau..."
                            required
                            className="form-control"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Catégorie</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="form-control"
                            >
                                {PRODUCT_CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Unité</label>
                            <select
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                className="form-control"
                            >
                                {PRODUCT_UNITS.map(unit => (
                                    <option key={unit} value={unit}>{unit}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Prix de vente</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="0"
                                className="form-control"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Stock actuel</label>
                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                min="0"
                                className="form-control"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Stock Min (Alerte)</label>
                            <input
                                type="number"
                                name="minStock"
                                value={formData.minStock}
                                onChange={handleChange}
                                min="0"
                                className="form-control"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description (Optionnel)</label>
                        <textarea
                            name="description"
                            value={formData.description || ''}
                            onChange={handleChange}
                            className="form-control"
                            placeholder="Détails supplémentaires..."
                        />
                    </div>



                    <div className="modal-footer">
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            Annuler
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Enregistrement...' : (initialData ? 'Mettre à jour' : 'Créer le produit')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductModal;
