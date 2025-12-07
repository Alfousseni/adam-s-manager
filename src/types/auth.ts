export enum UserRole {
    ADMIN_GENERAL = 'ADMIN_GENERAL',
    ADMIN = 'ADMIN',
    CAISSIER = 'CAISSIER'
}

export interface Quincaillerie {
    id: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    createdAt: Date;
    createdBy: string; // ADMIN_GENERAL userId
    adminId?: string; // L'ADMIN assigné à cette quincaillerie
}

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    quincaillerieId?: string; // null pour ADMIN_GENERAL, requis pour ADMIN et CAISSIER
    createdAt: Date;
    createdBy: string;
    isActive: boolean;
}

export interface AuthUser {
    uid: string;
    email: string;
    role: UserRole;
    quincaillerieId?: string;
    name: string;
}
