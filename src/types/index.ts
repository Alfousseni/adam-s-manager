// Types pour les Produits
export interface Product {
    id: string;
    name: string;
    description: string;
    category: string;
    sku: string;
    barcode?: string;
    price: number;
    costPrice: number;
    quantity: number;
    minQuantity: number;
    supplier?: string;
    imageUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Types pour les Catégories
export interface Category {
    id: string;
    name: string;
    description?: string;
    icon?: string;
    createdAt: Date;
}

// Types pour les Ventes
export interface Sale {
    id: string;
    customerId?: string;
    customerName?: string;
    items: SaleItem[];
    totalAmount: number;
    paymentMethod: 'cash' | 'card' | 'transfer' | 'credit';
    status: 'completed' | 'pending' | 'cancelled';
    createdAt: Date;
    createdBy: string;
}

export interface SaleItem {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

// Types pour les Clients
export interface Customer {
    id: string;
    name: string;
    email?: string;
    phone: string;
    address?: string;
    totalPurchases: number;
    createdAt: Date;
}

// Types pour les Fournisseurs
export interface Supplier {
    id: string;
    name: string;
    email?: string;
    phone: string;
    address?: string;
    products: string[];
    createdAt: Date;
}

// Types pour les Mouvements de Stock
export interface StockMovement {
    id: string;
    productId: string;
    productName: string;
    type: 'in' | 'out' | 'adjustment';
    quantity: number;
    reason: string;
    createdAt: Date;
    createdBy: string;
}

// Types pour l'Utilisateur
export interface User {
    id: string;
    email: string;
    displayName: string;
    role: 'admin' | 'manager' | 'cashier';
    createdAt: Date;
}
