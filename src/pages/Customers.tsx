import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CustomerService } from '../services/customerService';
import { Customer } from '../types/customer';
import CustomerModal from '../components/customers/CustomerModal';
import Icon from '../components/common/Icon';
import Toast from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import './Customers.css';

const Customers: React.FC = () => {
    const { currentUser } = useAuth();
    const { toasts, showToast, removeToast } = useToast();

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

    // Initial Load
    useEffect(() => {
        loadCustomers();
    }, [currentUser]);

    const loadCustomers = async () => {
        if (!currentUser?.quincaillerieId) return;

        try {
            setLoading(true);
            const data = await CustomerService.getCustomersByQuincaillerie(currentUser.quincaillerieId);
            setCustomers(data);
        } catch (error) {
            console.error(error);
            showToast('Erreur lors du chargement des clients', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Handlers
    const handleOpenAddModal = () => {
        setEditingCustomer(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (customer: Customer) => {
        setEditingCustomer(customer);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingCustomer(null);
    };

    const handleSaveCustomer = async (customerData: Partial<Customer>) => {
        if (!currentUser?.quincaillerieId) return;

        try {
            if (editingCustomer && editingCustomer.id) {
                // Edit
                await CustomerService.updateCustomer(editingCustomer.id, customerData);
                showToast('Client mis à jour avec succès', 'success');
            } else {
                // Create
                await CustomerService.addCustomer({
                    ...customerData as any,
                    quincaillerieId: currentUser.quincaillerieId
                });
                showToast('Client créé avec succès', 'success');
            }
            loadCustomers(); // Refresh list
        } catch (error) {
            console.error(error);
            showToast('Erreur lors de la sauvegarde', 'error');
            throw error;
        }
    };

    const handleDeleteCustomer = async (id: string | undefined) => {
        if (!id) return;
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) return;

        try {
            await CustomerService.deleteCustomer(id);
            showToast('Client supprimé', 'success');
            setCustomers(prev => prev.filter(c => c.id !== id));
        } catch (error) {
            console.error(error);
            showToast('Erreur lors de la suppression', 'error');
        }
    };

    // Filtering
    const filteredCustomers = customers.filter(customer => {
        return customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.phone.includes(searchTerm);
    });

    const getInitials = (name: string) => {
        return name.substring(0, 2).toUpperCase();
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Clients</h1>
                    <p className="page-subtitle">Gérez vos clients et leurs dettes</p>
                </div>
                <button className="btn-primary" onClick={handleOpenAddModal}>
                    <Icon name="plus" size={20} />
                    <span>Nouveau Client</span>
                </button>
            </div>

            <div className="filters-bar">
                <div className="search-input-container">
                    <span className="search-icon"><Icon name="search" size={18} /></span>
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou téléphone..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="customers-table-container">
                {customers.length === 0 && !loading ? (
                    <div className="empty-state">
                        <Icon name="customers" size={48} />
                        <h3>Aucun client</h3>
                        <p>Ajoutez votre premier client pour commencer.</p>
                    </div>
                ) : (
                    <table className="customers-table">
                        <thead>
                            <tr>
                                <th style={{ width: '50px' }}></th>
                                <th>Nom</th>
                                <th>Téléphone</th>
                                <th>Achats Total</th>
                                <th>Dette</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomers.map(customer => (
                                <tr key={customer.id}>
                                    <td>
                                        <div className="customer-avatar">
                                            {getInitials(customer.name)}
                                        </div>
                                    </td>
                                    <td>
                                        <strong>{customer.name}</strong>
                                        {customer.email && <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{customer.email}</div>}
                                    </td>
                                    <td>{customer.phone}</td>
                                    <td>{(customer.totalPurchases || 0).toLocaleString()} FCFA</td>
                                    <td>
                                        {customer.debt > 0 ? (
                                            <span className="badge-debt">
                                                {customer.debt.toLocaleString()} FCFA
                                            </span>
                                        ) : (
                                            <span style={{ color: 'var(--success-color)' }}>-</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="actions-cell" style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                                className="btn-icon"
                                                onClick={() => handleOpenEditModal(customer)}
                                                title="Modifier"
                                            >
                                                <Icon name="edit" size={18} />
                                            </button>
                                            <button
                                                className="btn-icon delete"
                                                onClick={() => handleDeleteCustomer(customer.id)}
                                                title="Supprimer"
                                            >
                                                <Icon name="trash" size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            <CustomerModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={handleSaveCustomer}
                initialData={editingCustomer}
            />

            {/* Toast Notifications */}
            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default Customers;
