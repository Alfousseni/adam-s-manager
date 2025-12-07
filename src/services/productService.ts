import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    getDocs,
    orderBy,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Product } from '../types/product';

const COLLECTION_NAME = 'products';

export const ProductService = {
    // Ajouter un produit
    addProduct: async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const docRef = await addDoc(collection(db, COLLECTION_NAME), {
                ...productData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return { id: docRef.id, ...productData };
        } catch (error) {
            console.error("Erreur lors de l'ajout du produit:", error);
            throw error;
        }
    },

    // Récupérer les produits d'une quincaillerie spécifique
    getProductsByQuincaillerie: async (quincaillerieId: string) => {
        try {
            // Requête simple sans tri pour éviter l'erreur d'Index Firestore
            const q = query(
                collection(db, COLLECTION_NAME),
                where('quincaillerieId', '==', quincaillerieId)
            );

            const querySnapshot = await getDocs(q);
            const products = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Product[];

            // Tri côté client (plus récents en premier)
            return products.sort((a, b) => {
                const dateA = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : 0;
                const dateB = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : 0;
                return dateB - dateA;
            });
        } catch (error) {
            console.error("Erreur lors de la récupération des produits:", error);
            throw error;
        }
    },

    // Mettre à jour un produit
    updateProduct: async (id: string, updates: Partial<Product>) => {
        try {
            const productRef = doc(db, COLLECTION_NAME, id);
            await updateDoc(productRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error("Erreur lors de la mise à jour:", error);
            throw error;
        }
    },

    // Supprimer un produit
    deleteProduct: async (id: string) => {
        try {
            await deleteDoc(doc(db, COLLECTION_NAME, id));
        } catch (error) {
            console.error("Erreur lors de la suppression:", error);
            throw error;
        }
    }
};
