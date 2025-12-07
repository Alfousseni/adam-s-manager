import {
    collection,
    doc,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    serverTimestamp,
    writeBatch,
    increment,
    Timestamp,
    limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Sale } from '../types/sale';

const COLLECTION_NAME = 'sales';

export const SaleService = {
    // Enregistrer une nouvelle vente
    createSale: async (saleData: Omit<Sale, 'id' | 'createdAt' | 'status'>) => {
        const batch = writeBatch(db);

        try {
            // 1. Créer la référence de la vente
            const saleRef = doc(collection(db, COLLECTION_NAME));

            // 2. Préparer les données de la vente
            const finalSaleData = {
                ...saleData,
                status: 'COMPLETED',
                createdAt: serverTimestamp()
            };

            batch.set(saleRef, finalSaleData);

            // 3. Mettre à jour les stocks des produits
            for (const item of saleData.items) {
                const productRef = doc(db, 'products', item.productId);
                // Décrémenter le stock
                batch.update(productRef, {
                    stock: increment(-item.quantity),
                    updatedAt: serverTimestamp()
                });
            }

            // 4. Mettre à jour le client (si existant)
            if (saleData.customerId) {
                const customerRef = doc(db, 'customers', saleData.customerId);

                // Calculer la dette si paiement partiel ou crédit
                // Pour l'instant on suppose que "CREDIT" signifie 100% dette, 
                // mais on peut affiner avec amountPaid vs totalAmount
                let debtIncrease = 0;
                if (saleData.paymentMethod === 'CREDIT') {
                    debtIncrease = saleData.totalAmount;
                } else if (saleData.totalAmount > saleData.amountPaid) {
                    debtIncrease = saleData.totalAmount - saleData.amountPaid;
                }

                batch.update(customerRef, {
                    totalPurchases: increment(saleData.totalAmount),
                    debt: increment(debtIncrease),
                    lastPurchaseDate: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
            }

            // Exécuter toutes les écritures en atomique
            await batch.commit();

            return saleRef.id;

        } catch (error) {
            console.error("Erreur lors de la création de la vente:", error);
            throw error;
        }
    },

    // Récupérer l'historique des ventes (récentes)
    getSalesByQuincaillerie: async (quincaillerieId: string, limitCount = 50) => {
        try {
            // Pas de orderBy composée pour éviter l'index error au début
            // On filtre juste par quincaillerie
            const q = query(
                collection(db, COLLECTION_NAME),
                where('quincaillerieId', '==', quincaillerieId),
                limit(limitCount)
                // orderBy('createdAt', 'desc') // On fera le tri en JS pour l'instant
            );

            const snapshot = await getDocs(q);
            const sales = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() // Convertir Timestamp
            })) as Sale[];

            // Tri JS
            return sales.sort((a, b) => {
                const tA = a.createdAt?.getTime() || 0;
                const tB = b.createdAt?.getTime() || 0;
                return tB - tA;
            });

        } catch (error) {
            console.error("Erreur historique ventes:", error);
            throw error;
        }
    }
};
