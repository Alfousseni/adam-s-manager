import {
    collection,
    doc,
    addDoc,
    getDocs,
    getDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    runTransaction,
    limit,
    Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { InventoryMovement, MovementType } from '../types/inventory';

const MOVEMENTS_COLLECTION = 'inventory_movements';
const PRODUCTS_COLLECTION = 'products';

export const InventoryService = {
    // Ajouter un mouvement de stock (Entrée ou Sortie)
    addMovement: async (
        quincaillerieId: string,
        productId: string,
        type: MovementType,
        quantity: number,
        userId: string,
        productName: string,
        reason: string = ''
    ) => {
        try {
            await runTransaction(db, async (transaction) => {
                // 1. Lire le produit actuel pour avoir le stock précis
                const productRef = doc(db, PRODUCTS_COLLECTION, productId);
                const productSnap = await transaction.get(productRef);

                if (!productSnap.exists()) {
                    throw new Error("Produit introuvable");
                }

                const currentStock = productSnap.data().stock || 0;

                // 2. Calculer le nouveau stock
                let newStock = currentStock;
                if (type === 'RESTOCK' || type === 'RETURN') {
                    newStock += quantity;
                } else if (type === 'SALE' || type === 'ADJUSTMENT') {
                    // Pour ADJUSTMENT, cela dépend si on veut ajouter ou retirer. 
                    // Simplification ici : ADJUSTMENT est souvent négatif pour perte, mais positif pour correction.
                    // Pour éviter l'ambiguité, on considère quantity comme absolu et type détermine le signe.
                    // Si on veut faire un ajustement positif ("J'ai trouvé 2 articles"), on utilisera RESTOCK ou un nouveau type.
                    // Mais usuellement :
                    // RESTOCK (+)
                    // SALE (-)
                    // RETURN (+)
                    // ADJUSTMENT peut être +/-.
                    // Pour simplifier cette fonction : on va dire que si c'est ADJUSTMENT, l'utilisateur a passé un nombre positif ou négatif.
                    // MAIS mon type quantity est "always positive".
                    // Changeons la logique : 
                    // Si RESTOCK/RETURN : +
                    // Si SALE : -
                    // Si ADJUSTMENT : on assume pour l'instant que c'est une CORRECTION MANUELLE (souvent négative pour perte, mais peut être positive).
                    // Pour être sûr, je vais demander à l'appelant de gérer le signe si c'est un ajustement ? Non, restons explicite.
                    newStock -= quantity;
                }

                // Cas spécial pour ADJUSTMENT (Recomptage) : souvent on veut SET le stock, pas l'incrémenter.
                // Ici on fait du mouvement relatif. 
                // Pour faire simple : RESTOCK = Entrée, ADJUSTMENT = Sortie (Perte/Casse).

                // 3. Mettre à jour le produit
                transaction.update(productRef, {
                    stock: newStock,
                    updatedAt: serverTimestamp()
                });

                // 4. Créer le log du mouvement
                const movementRef = doc(collection(db, MOVEMENTS_COLLECTION));
                const movementData: any = { // Use any to allow serverTimestamp
                    quincaillerieId,
                    productId,
                    productName,
                    type,
                    quantity, // Valeur absolue enregistrée
                    previousStock: currentStock,
                    newStock: newStock,
                    reason,
                    performedBy: userId,
                    createdAt: serverTimestamp()
                };

                transaction.set(movementRef, movementData);
            });
        } catch (error) {
            console.error("Erreur mouvement stock:", error);
            throw error;
        }
    },

    // Récupérer l'historique des mouvements d'une quincaillerie
    getMovements: async (quincaillerieId: string, limitCount = 50) => {
        try {
            const q = query(
                collection(db, MOVEMENTS_COLLECTION),
                where('quincaillerieId', '==', quincaillerieId),
                // orderBy('createdAt', 'desc'), // Index issue potential
                limit(limitCount)
            );

            const snapshot = await getDocs(q);
            const movements = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate()
            })) as InventoryMovement[];

            return movements.sort((a, b) => {
                const tA = a.createdAt?.getTime() || 0;
                const tB = b.createdAt?.getTime() || 0;
                return tB - tA;
            });
        } catch (error) {
            console.error("Erreur historique mouvements:", error);
            return [];
        }
    },

    // Récupérer l'historique d'un produit spécifique
    getProductMovements: async (productId: string) => {
        try {
            const q = query(
                collection(db, MOVEMENTS_COLLECTION),
                where('productId', '==', productId)
            );

            const snapshot = await getDocs(q);
            const movements = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate()
            })) as InventoryMovement[];

            return movements.sort((a, b) => b.createdAt - a.createdAt);
        } catch (error) {
            console.error(error);
            return [];
        }
    }
};
