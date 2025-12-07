import React from 'react';
import { Product } from '../../types';
import { formatPrice } from '../../utils/formatters';

interface ProductCardProps {
    product: Product;
    onEdit?: (product: Product) => void;
    onDelete?: (id: string) => void;
    onClick?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
    product,
    onEdit,
    onDelete,
    onClick
}) => {
    const isLowStock = product.quantity <= product.minQuantity;

    return (
        <div
            className={`product-card ${isLowStock ? 'low-stock' : ''}`}
            onClick={() => onClick?.(product)}
        >
            {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="product-image" />
            ) : (
                <div className="product-image-placeholder">
                    <span>📦</span>
                </div>
            )}

            <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-category">{product.category}</p>
                <p className="product-sku">SKU: {product.sku}</p>

                <div className="product-footer">
                    <div className="product-price">
                        {formatPrice(product.price)}
                    </div>
                    <div className={`product-stock ${isLowStock ? 'low' : ''}`}>
                        Stock: {product.quantity}
                        {isLowStock && ' ⚠️'}
                    </div>
                </div>
            </div>

            {(onEdit || onDelete) && (
                <div className="product-actions">
                    {onEdit && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(product);
                            }}
                            className="btn-icon"
                        >
                            ✏️
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Supprimer ce produit ?')) {
                                    onDelete(product.id);
                                }
                            }}
                            className="btn-icon btn-danger"
                        >
                            🗑️
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ProductCard;
