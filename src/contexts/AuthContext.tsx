import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { AuthService } from '../services/authService';
import { QuincaillerieService } from '../services/quincaillerieService';
import { AuthUser, Quincaillerie } from '../types/auth'; // Ensure Quincaillerie is imported

interface AuthContextType {
    currentUser: AuthUser | null;
    currentQuincaillerie: Quincaillerie | null;
    loading: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    currentUser: null,
    currentQuincaillerie: null,
    loading: true,
    signOut: async () => { }
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
    const [currentQuincaillerie, setCurrentQuincaillerie] = useState<Quincaillerie | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const userData = await AuthService.getUserData(firebaseUser.uid);

                    if (userData) {
                        setCurrentUser({
                            uid: firebaseUser.uid,
                            email: firebaseUser.email!,
                            role: userData.role,
                            quincaillerieId: userData.quincaillerieId,
                            name: userData.name
                        });

                        // Charger la quincaillerie
                        if (userData.quincaillerieId) {
                            const qData = await QuincaillerieService.getQuincaillerie(userData.quincaillerieId);
                            setCurrentQuincaillerie(qData);
                        } else {
                            setCurrentQuincaillerie(null);
                        }
                    } else {
                        setCurrentUser(null);
                        setCurrentQuincaillerie(null);
                    }
                } catch (error) {
                    console.error('Error loading user data:', error);
                    setCurrentUser(null);
                    setCurrentQuincaillerie(null);
                }
            } else {
                setCurrentUser(null);
                setCurrentQuincaillerie(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const signOut = async () => {
        await AuthService.signOut();
        setCurrentUser(null);
        setCurrentQuincaillerie(null);
    };

    const value = {
        currentUser,
        currentQuincaillerie,
        loading,
        signOut
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
