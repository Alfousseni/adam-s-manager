import { Product, Client, Sale } from './types';

export const HARDWARE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Ciment Portland (50kg)',
    category: 'Matériaux',
    price: 12.50,
    stock: 150,
    image: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: '2',
    name: 'Marteau Arrache-clou Pro',
    category: 'Outils',
    price: 24.99,
    stock: 45,
    image: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: '3',
    name: 'Perceuse Sans Fil 18V',
    category: 'Outillage élec.',
    price: 129.00,
    stock: 20,
    image: 'https://picsum.photos/200/200?random=3'
  },
  {
    id: '4',
    name: 'Peinture Intérieure Blanche (5L)',
    category: 'Peinture & Déco',
    price: 45.00,
    stock: 30,
    image: 'https://picsum.photos/200/200?random=4'
  },
  {
    id: '5',
    name: 'Boîte de Clous Acier (500pcs)',
    category: 'Fixations',
    price: 8.50,
    stock: 200,
    image: 'https://picsum.photos/200/200?random=5'
  },
  {
    id: '6',
    name: 'Casque de Chantier (Jaune)',
    category: 'Sécurité',
    price: 15.75,
    stock: 60,
    image: 'https://picsum.photos/200/200?random=6'
  },
  {
    id: '7',
    name: 'Mètre Ruban (5m)',
    category: 'Outils',
    price: 9.99,
    stock: 80,
    image: 'https://picsum.photos/200/200?random=7'
  },
  {
    id: '8',
    name: 'Meuleuse d\'Angle',
    category: 'Outillage élec.',
    price: 89.50,
    stock: 15,
    image: 'https://picsum.photos/200/200?random=8'
  },
  {
    id: '9',
    name: 'Brique Rouge (Palette)',
    category: 'Matériaux',
    price: 250.00,
    stock: 10,
    image: 'https://picsum.photos/200/200?random=9'
  },
  {
    id: '10',
    name: 'Jeu de Tournevis (12pcs)',
    category: 'Outils',
    price: 34.50,
    stock: 35,
    image: 'https://picsum.photos/200/200?random=10'
  },
];

export const DUMMY_CLIENTS: Client[] = [
  { id: '1', name: 'Entreprise Martin', email: 'contact@martin.btp', phone: '06 01 02 03 04', totalSpent: 12500.50, lastVisit: '2023-10-25' },
  { id: '2', name: 'Jean Dupont', email: 'jean.dupont@email.com', phone: '06 99 88 77 66', totalSpent: 450.20, lastVisit: '2023-10-28' },
  { id: '3', name: 'Sarl Construction', email: 'info@sarl-construction.fr', phone: '04 56 78 90 12', totalSpent: 5600.00, lastVisit: '2023-10-20' },
  { id: '4', name: 'Marie Curie', email: 'marie.renov@email.com', phone: '07 11 22 33 44', totalSpent: 120.00, lastVisit: '2023-10-29' },
];

export const RECENT_SALES: Sale[] = [
  { id: 'CMD-1024', date: '2023-10-29', total: 145.50, itemsCount: 3, paymentMethod: 'Carte Bancaire', status: 'Completed' },
  { id: 'CMD-1023', date: '2023-10-29', total: 24.00, itemsCount: 1, paymentMethod: 'Espèces', status: 'Completed' },
  { id: 'CMD-1022', date: '2023-10-28', total: 1250.00, itemsCount: 15, paymentMethod: 'Virement', status: 'Completed' },
  { id: 'CMD-1021', date: '2023-10-28', total: 89.90, itemsCount: 4, paymentMethod: 'Carte Bancaire', status: 'Completed' },
  { id: 'CMD-1020', date: '2023-10-27', total: 12.50, itemsCount: 1, paymentMethod: 'Espèces', status: 'Refunded' },
];

export const TAX_RATE = 0.20; // 20% TVA