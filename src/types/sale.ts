export type PaymentMethod = 'CASH' | 'MOBILE_MONEY' | 'CARD' | 'CREDIT'; // CREDIT = Dette

export interface SaleItem {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface Sale {
    id?: string;
    quincaillerieId: string;
    sellerId: string;
    sellerName?: string; // Nom du vendeur au moment de la vente

    customerId?: string | null;
    customerName?: string | null;

    items: SaleItem[];

    subTotal: number;
    discount: number; // Remise globale
    totalAmount: number; // Montant final payé

    paymentMethod: PaymentMethod;
    amountPaid: number; // Montant versé (pour calculer la monnaie ou la dette)

    createdAt: any; // Timestamp
    status: 'COMPLETED' | 'CANCELLED';
}
