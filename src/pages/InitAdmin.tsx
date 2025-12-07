import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const InitAdmin: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const ADMIN_EMAIL = 'coulybaly.alf@gmail.com';
    const ADMIN_PASSWORD = 'Coulybaly172001';
    const ADMIN_NAME = 'Alf Coulybaly';

    const createAdminGeneral = async () => {
        setLoading(true);
        setMessage('');
        setError('');

        try {
            // Créer le compte Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                ADMIN_EMAIL,
                ADMIN_PASSWORD
            );

            const userId = userCredential.user.uid;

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

            setMessage(`✅ Compte ADMIN_GENERAL créé avec succès!
            
📧 Email: ${ADMIN_EMAIL}
🔑 Password: ${ADMIN_PASSWORD}
👤 UID: ${userId}

Vous pouvez maintenant fermer cette page et vous connecter !`);

        } catch (err: any) {
            if (err.code === 'auth/email-already-in-use') {
                setError(`ℹ️ Ce compte existe déjà!
                
Essayez de vous connecter avec:
📧 Email: ${ADMIN_EMAIL}
🔑 Password: ${ADMIN_PASSWORD}`);
            } else {
                setError(`❌ Erreur: ${err.message || err.code}`);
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
                maxWidth: '600px',
                width: '100%',
                textAlign: 'center'
            }}>
                <div style={{
                    fontSize: '4rem',
                    marginBottom: '1rem'
                }}>
                    🔐
                </div>

                <h1 style={{
                    fontSize: '2rem',
                    marginBottom: '0.5rem',
                    color: 'var(--text-primary)'
                }}>
                    Initialisation ADMIN_GENERAL
                </h1>

                <p style={{
                    color: 'var(--text-secondary)',
                    marginBottom: '2rem'
                }}>
                    Cliquez sur le bouton ci-dessous pour créer le compte administrateur principal.
                    <br />
                    <strong>À n'exécuter qu'une seule fois!</strong>
                </p>

                {!message && !error && (
                    <button
                        onClick={createAdminGeneral}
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
                        {loading ? '⏳ Création en cours...' : '🚀 Créer ADMIN_GENERAL'}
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
                        fontSize: '0.9rem'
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
                        fontSize: '0.9rem'
                    }}>
                        {error}
                    </div>
                )}

                <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: 'rgba(168, 85, 247, 0.05)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    color: 'var(--text-tertiary)'
                }}>
                    <strong>Note:</strong> Après la création, accédez à la page de connexion principale
                    <br />
                    Cette page ne doit être utilisée qu'une seule fois
                </div>
            </div>
        </div>
    );
};

export default InitAdmin;
