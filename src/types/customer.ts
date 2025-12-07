export interface Customer {
    id?: string;
    quincaillerieId: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    totalPurchases: number;
    debt: number; // Dette client
    lastPurchaseDate?: any; // Timestamp ou Date
    createdAt: any;
    updatedAt: any;
}
