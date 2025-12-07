export interface Product {
    id?: string;
    quincaillerieId: string; // Liaison avec la boutique
    name: string;
    description?: string;
    category: string;
    price: number;
    buyingPrice?: number; // Prix d'achat pour calculer la marge (optionnel pour l'instant)
    stock: number;
    minStock: number; // Seuil pour alerte de stock bas
    unit: string; // ex: 'pièce', 'kg', 'mètre', 'sac'
    imageUrl?: string;
    createdAt: any; // Timestamp Firebase
    updatedAt: any;
}

export const PRODUCT_CATEGORIES = [
    'Construction',
    'Plomberie',
    'Électricité',
    'Peinture',
    'Outillage',
    'Jardinage',
    'Quincaillerie',
    'Autre'
];

export const PRODUCT_UNITS = [
    'Pièce',
    'Kg',
    'Mètre',
    'Litres',
    'Sac',
    'Boîte',
    'Palette'
];
