export type MovementType = 'SALE' | 'RESTOCK' | 'ADJUSTMENT' | 'RETURN';

export interface InventoryMovement {
    id?: string;
    quincaillerieId: string;
    productId: string;
    productName: string;

    type: MovementType;
    quantity: number; // Toujours positif, le type détermine le sens (+ ou -)
    previousStock: number; // Stock avant mouvement
    newStock: number; // Stock après mouvement

    reason?: string; // Ex: "Livraison Fournisseur X", "Casse", "Vente #123"
    performedBy: string; // User ID
    createdAt: any; // Timestamp
}
