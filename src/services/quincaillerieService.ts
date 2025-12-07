import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Quincaillerie } from '../types/auth';

const COLLECTION_NAME = 'quincailleries';

export const QuincaillerieService = {
    getQuincaillerie: async (id: string): Promise<Quincaillerie | null> => {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() } as Quincaillerie;
            } else {
                return null;
            }
        } catch (error) {
            console.error("Erreur chargement quincaillerie:", error);
            throw error;
        }
    }
};
