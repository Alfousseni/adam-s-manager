import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Customer } from '../types/customer';

const COLLECTION_NAME = 'customers';

export const CustomerService = {
    // Récupérer les clients d'une quincaillerie
    getCustomersByQuincaillerie: async (quincaillerieId: string): Promise<Customer[]> => {
        try {
            const q = query(
                collection(db, COLLECTION_NAME),
                where('quincaillerieId', '==', quincaillerieId)
            );

            const querySnapshot = await getDocs(q);
            const customers = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Customer[];

            // Tri alphabétique par nom côté client
            return customers.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
            console.error("Erreur lors de la récupération des clients:", error);
            throw error;
        }
    },

    // Récupérer un client par ID
    getCustomerById: async (id: string): Promise<Customer | null> => {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return {
                    id: docSnap.id,
                    ...docSnap.data()
                } as Customer;
            }
            return null;
        } catch (error) {
            console.error("Erreur récupération client:", error);
            throw error;
        }
    },

    // Créer un nouveau client
    addCustomer: async (customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalPurchases' | 'debt'>) => {
        try {
            const docRef = await addDoc(collection(db, COLLECTION_NAME), {
                ...customerData,
                totalPurchases: 0,
                debt: 0,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return docRef.id;
        } catch (error) {
            console.error("Erreur création client:", error);
            throw error;
        }
    },

    // Mettre à jour un client
    updateCustomer: async (id: string, updates: Partial<Customer>) => {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            await updateDoc(docRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error("Erreur maj client:", error);
            throw error;
        }
    },

    // Supprimer un client
    deleteCustomer: async (id: string) => {
        try {
            await deleteDoc(doc(db, COLLECTION_NAME, id));
        } catch (error) {
            console.error("Erreur suppression client:", error);
            throw error;
        }
    }
};
