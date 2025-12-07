# Components

Ce dossier contient tous les composants réutilisables de l'application.

## Structure

- **common/** - Composants UI génériques (Button, Input, Modal, Card, etc.)
- **layout/** - Composants de mise en page (NavBar, Sidebar, Header, Footer)
- **products/** - Composants spécifiques aux produits (ProductCard, ProductForm, ProductList)
- **inventory/** - Composants de gestion d'inventaire
- **sales/** - Composants de point de vente (Cart, SaleForm, Receipt)
- **customers/** - Composants de gestion clients

## Bonnes pratiques

- Chaque composant doit être dans son propre dossier avec son fichier `.tsx`
- Utiliser TypeScript pour tous les composants
- Privilégier les composants fonctionnels avec hooks
- Exporter par défaut le composant principal
