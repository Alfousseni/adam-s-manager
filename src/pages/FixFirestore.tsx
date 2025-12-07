import React, { useState } from 'react';
import { doc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const FixFirestore: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const ADMIN_EMAIL = 'coulybaly.alf@gmail.com';
    const ADMIN_NAME = 'Alf Coulybaly';

    const createFirestoreDocument = async () => {
        setLoading(true);
        setMessage('');
        setError('');

        try {
            // Récupérer l'utilisateur actuel connecté
            const currentUser = auth.currentUser;

            if (!currentUser) {
                setError(`❌ Vous devez d'abord vous connecter avec:
                
📧 Email: ${ADMIN_EMAIL}
🔑 Password: Coulybaly172001

Puis revenez sur cette page.`);
                setLoading(false);
                return;
            }

            const userId = currentUser.uid;

            // Vérifier si le document existe déjà
            const userDocRef = doc(db, 'users', userId);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                const data = userDoc.data();
                setMessage(`✅ Le document Firestore existe déjà !
                
📧 Email: ${data.email}
👤 Nom: ${data.name}
🔑 Rôle: ${data.role}
💼 UID: ${userId}

Vous pouvez maintenant retourner à la page de connexion !`);
                setLoading(false);
                return;
            }

            // Créer le document Firestore
            await setDoc(userDocRef, {
                email: ADMIN_EMAIL,
                name: ADMIN_NAME,
                role: 'ADMIN_GENERAL',
                quincaillerieId: null,
                createdAt: Timestamp.now(),
                createdBy: userId,
                isActive: true
            });

            setMessage(`✅ Document Firestore créé avec succès !
            
📧 Email: ${ADMIN_EMAIL}
👤 Nom: ${ADMIN_NAME}
🔑 Rôle: ADMIN_GENERAL
💼 UID: ${userId}

Retournez à la page de connexion et reconnectez-vous !`);

        } catch (err: any) {
            console.error('Erreur:', err);

            if (err.code === 'permission-denied') {
                setError(`❌ Erreur de permissions Firestore !

Les règles de sécurité bloquent l'accès.

📋 Solution dans Firebase Console:
1. Allez dans Firestore Database
2. Onglet "Rules"
3. Remplacez par:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}

4. Cliquez "Publish"
5. Revenez ici et réessayez`);
            } else if (err.code === 'unavailable') {
                setError(`❌ Firestore n'est pas disponible !

Vérifiez dans Firebase Console que:
1. Firestore Database est activé (pas Realtime Database)
2. Vous êtes sur le bon projet
3. Votre connexion Internet fonctionne`);
            } else {
                setError(`❌ Erreur: ${err.message || err.code}

Détails: ${err.toString()}`);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-primary)',
            padding: '2rem'
        }}>
            <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '3rem',
                maxWidth: '700px',
                width: '100%',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                    🔧
                </div>

                <h1 style={{
                    fontSize: '2rem',
                    marginBottom: '0.5rem',
                    color: 'var(--text-primary)'
                }}>
                    Créer le Document Firestore
                </h1>

                <p style={{
                    color: 'var(--text-secondary)',
                    marginBottom: '2rem'
                }}>
                    Le compte Authentication existe, mais le document Firestore est manquant.
                    <br />
                    <strong>Connectez-vous d'abord</strong>, puis cliquez sur le bouton ci-dessous.
                </p>

                <div style={{
                    background: 'rgba(168, 85, 247, 0.1)',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    textAlign: 'left',
                    fontSize: '0.9rem'
                }}>
                    <strong>📋 Instructions:</strong>
                    <ol style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
                        <li>Ouvrez un nouvel onglet</li>
                        <li>Allez sur: http://localhost:5173</li>
                        <li>Connectez-vous avec coulybaly.alf@gmail.com</li>
                        <li>Revenez ici et cliquez sur le bouton</li>
                    </ol>
                </div>

                {!message && !error && (
                    <button
                        onClick={createFirestoreDocument}
                        disabled={loading}
                        style={{
                            padding: '1rem 2rem',
                            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'white',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? '⏳ Création en cours...' : '🔧 Créer Document Firestore'}
                    </button>
                )}

                {message && (
                    <div style={{
                        padding: '1.5rem',
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        borderRadius: '8px',
                        color: 'var(--success-color)',
                        whiteSpace: 'pre-line',
                        textAlign: 'left',
                        fontFamily: 'monospace',
                        fontSize: '0.9rem',
                        marginTop: '1rem'
                    }}>
                        {message}
                    </div>
                )}

                {error && (
                    <div style={{
                        padding: '1.5rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '8px',
                        color: 'var(--danger-color)',
                        whiteSpace: 'pre-line',
                        textAlign: 'left',
                        fontFamily: 'monospace',
                        fontSize: '0.85rem',
                        marginTop: '1rem'
                    }}>
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FixFirestore;
