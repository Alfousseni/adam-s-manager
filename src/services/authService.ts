import {
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    createUserWithEmailAndPassword,
    User as FirebaseUser
} from 'firebase/auth';
import {
    doc,
    getDoc,
    setDoc,
    collection,
    query,
    where,
    getDocs,
    Timestamp
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User, UserRole, AuthUser, Quincaillerie } from '../types/auth';

const USERS_COLLECTION = 'users';
const QUINCAILLERIES_COLLECTION = 'quincailleries';

export class AuthService {
    // Login
    static async signIn(email: string, password: string): Promise<AuthUser> {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const userData = await this.getUserData(userCredential.user.uid);

        if (!userData) {
            throw new Error('Données utilisateur introuvables');
        }

        if (!userData.isActive) {
            await firebaseSignOut(auth);
            throw new Error('Compte désactivé. Contactez l\'administrateur.');
        }

        return {
            uid: userCredential.user.uid,
            email: userCredential.user.email!,
            role: userData.role,
            quincaillerieId: userData.quincaillerieId,
            name: userData.name
        };
    }

    // Logout
    static async signOut(): Promise<void> {
        await firebaseSignOut(auth);
    }

    // Get user data from Firestore
    static async getUserData(userId: string): Promise<User | null> {
        const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));

        if (!userDoc.exists()) {
            return null;
        }

        const data = userDoc.data();
        return {
            id: userDoc.id,
            ...data,
            createdAt: data.createdAt?.toDate()
        } as User;
    }

    // Create ADMIN_GENERAL (one-time setup)
    static async createAdminGeneral(
        email: string,
        password: string,
        name: string
    ): Promise<string> {
        // Créer le compte Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;

        // Créer le document dans Firestore
        await setDoc(doc(db, USERS_COLLECTION, userId), {
            email,
            name,
            role: UserRole.ADMIN_GENERAL,
            quincaillerieId: null,
            createdAt: Timestamp.now(),
            createdBy: userId, // Self-created
            isActive: true
        });

        return userId;
    }

    // ADMIN_GENERAL: Create Quincaillerie
    static async createQuincaillerie(
        quincaillerie: Omit<Quincaillerie, 'id' | 'createdAt' | 'createdBy'>,
        createdBy: string
    ): Promise<string> {
        const quincaillerieRef = doc(collection(db, QUINCAILLERIES_COLLECTION));

        await setDoc(quincaillerieRef, {
            ...quincaillerie,
            createdAt: Timestamp.now(),
            createdBy,
            adminId: null
        });

        return quincaillerieRef.id;
    }

    // ADMIN_GENERAL: Create ADMIN for a Quincaillerie
    static async createAdmin(
        email: string,
        password: string,
        name: string,
        quincaillerieId: string,
        createdBy: string
    ): Promise<string> {
        // Créer le compte Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;

        // Créer le document dans Firestore
        await setDoc(doc(db, USERS_COLLECTION, userId), {
            email,
            name,
            role: UserRole.ADMIN,
            quincaillerieId,
            createdAt: Timestamp.now(),
            createdBy,
            isActive: true
        });

        // Mettre à jour la quincaillerie avec l'adminId
        await setDoc(
            doc(db, QUINCAILLERIES_COLLECTION, quincaillerieId),
            { adminId: userId },
            { merge: true }
        );

        return userId;
    }

    // ADMIN: Create CAISSIER
    static async createCaissier(
        email: string,
        password: string,
        name: string,
        quincaillerieId: string,
        createdBy: string
    ): Promise<string> {
        // Créer le compte Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;

        // Créer le document dans Firestore
        await setDoc(doc(db, USERS_COLLECTION, userId), {
            email,
            name,
            role: UserRole.CAISSIER,
            quincaillerieId,
            createdAt: Timestamp.now(),
            createdBy,
            isActive: true
        });

        return userId;
    }

    // Get all quincailleries
    static async getAllQuincailleries(): Promise<Quincaillerie[]> {
        const querySnapshot = await getDocs(collection(db, QUINCAILLERIES_COLLECTION));

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        } as Quincaillerie));
    }

    // Get users by quincaillerie
    static async getUsersByQuincaillerie(quincaillerieId: string): Promise<User[]> {
        const q = query(
            collection(db, USERS_COLLECTION),
            where('quincaillerieId', '==', quincaillerieId)
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        } as User));
    }

    // Get all users (ADMIN_GENERAL only)
    static async getAllUsers(): Promise<User[]> {
        const querySnapshot = await getDocs(collection(db, USERS_COLLECTION));

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        } as User));
    }

    // Toggle user active status
    static async toggleUserStatus(userId: string, isActive: boolean): Promise<void> {
        await setDoc(
            doc(db, USERS_COLLECTION, userId),
            { isActive },
            { merge: true }
        );
    }
}
