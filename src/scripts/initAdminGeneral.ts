// Script d'initialisation du compte ADMIN_GENERAL
// À exécuter UNE SEULE FOIS dans la console du navigateur

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';

// Configuration Firebase (utilise les variables d'environnement de l'app)
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Informations du compte ADMIN_GENERAL
const ADMIN_EMAIL = 'coulybaly.alf@gmail.com';
const ADMIN_PASSWORD = 'Coulybaly172001';
const ADMIN_NAME = 'Alf Coulybaly';

async function createAdminGeneral() {
    try {
        console.log('🔄 Création du compte ADMIN_GENERAL...');

        // Créer le compte Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            ADMIN_EMAIL,
            ADMIN_PASSWORD
        );

        const userId = userCredential.user.uid;
        console.log('✅ Compte Firebase Auth créé, UID:', userId);

        // Créer le document dans Firestore
        await setDoc(doc(db, 'users', userId), {
            email: ADMIN_EMAIL,
            name: ADMIN_NAME,
            role: 'ADMIN_GENERAL',
            quincaillerieId: null,
            createdAt: Timestamp.now(),
            createdBy: userId,
            isActive: true
        });

        console.log('✅ Document Firestore créé');
        console.log('');
        console.log('========================================');
        console.log('✨ ADMIN_GENERAL créé avec succès ! ✨');
        console.log('========================================');
        console.log('📧 Email:', ADMIN_EMAIL);
        console.log('🔑 Password:', ADMIN_PASSWORD);
        console.log('👤 UID:', userId);
        console.log('');
        console.log('Vous pouvez maintenant vous connecter !');
        console.log('========================================');

    } catch (error) {
        console.error('');
        console.error('❌ Erreur lors de la création:', error);
        console.error('');

        if (error.code === 'auth/email-already-in-use') {
            console.log('ℹ️  Ce compte existe déjà!');
            console.log('Essayez de vous connecter avec:');
            console.log('📧 Email:', ADMIN_EMAIL);
            console.log('🔑 Password:', ADMIN_PASSWORD);
        } else if (error.code === 'auth/weak-password') {
            console.log('ℹ️  Le mot de passe doit contenir au moins 6 caractères');
        } else {
            console.log('Code erreur:', error.code);
            console.log('Message:', error.message);
        }
    }
}

// Exécuter la fonction
createAdminGeneral();

export default createAdminGeneral;
