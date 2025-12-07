import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { StockMovement } from '../types';

const COLLECTION_NAME = 'stock_movements';

export class StockMovementService {
    // Enregistrer un mouvement de stock
    static async create(movement: Omit<StockMovement, 'id' | 'createdAt'>): Promise<string> {
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
            ...movement,
            createdAt: Timestamp.now()
        });

        return docRef.id;
    }

    // Récupérer tous les mouvements
    static async getAll(): Promise<StockMovement[]> {
        const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        } as StockMovement));
    }

    // Récupérer les mouvements d'un produit
    static async getByProduct(productId: string): Promise<StockMovement[]> {
        const q = query(
            collection(db, COLLECTION_NAME),
            where('productId', '==', productId),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        } as StockMovement));
    }

    // Récupérer les mouvements par type
    static async getByType(type: 'in' | 'out' | 'adjustment'): Promise<StockMovement[]> {
        const q = query(
            collection(db, COLLECTION_NAME),
            where('type', '==', type),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        } as StockMovement));
    }
}
