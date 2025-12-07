import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SaleService } from '../services/saleService';
import { Sale } from '../types/sale';
import Icon from '../components/common/Icon';
import LogoLoader from '../components/common/LogoLoader';
import { PdfService } from '../services/pdfService';
import './SalesHistory.css';

const SalesHistory: React.FC = () => {
    const { currentUser, currentQuincaillerie } = useAuth();
    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('');

    // Modal State
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

    useEffect(() => {
        loadSales();
    }, [currentUser]);

    const loadSales = async () => {
        if (!currentUser?.quincaillerieId) return;
        setLoading(true);
        try {
            const data = await SaleService.getSalesByQuincaillerie(currentUser.quincaillerieId, 100);
            setSales(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredSales = sales.filter(sale => {
        // Search by ID, Amount, Seller or Customer Name (if available)
        const matchSearch =
            (sale.id?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
            sale.totalAmount.toString().includes(searchTerm) ||
            (sale.sellerName?.toLowerCase().includes(searchTerm.toLowerCase()) || '');

        // Date Filter
        let matchDate = true;
        if (dateFilter && sale.createdAt) {
            const sDate = new Date(sale.createdAt).toISOString().split('T')[0];
            matchDate = sDate === dateFilter;
        }

        return matchSearch && matchDate;
    });

    const openTicket = (sale: Sale) => {
        setSelectedSale(sale);
    };

    if (loading) return <div className="page-container"><LogoLoader fullScreen text="Chargement historique..." /></div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">Historique des Ventes</h1>
                <p className="page-subtitle">Consultez et analysez vos ventes passées</p>
            </div>

            <div className="sales-filters">
                <div className="search-input-container">
                    <span className="search-icon"><Icon name="search" size={18} /></span>
                    <input
                        type="text"
                        placeholder="Rechercher (ID, Montant, Vendeur)..."
                        className="search-input"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <input
                    type="date"
                    className="date-input"
                    style={{ maxWidth: '200px' }}
                    value={dateFilter}
                    onChange={e => setDateFilter(e.target.value)}
                />
            </div>

            <div className="table-container" style={{ background: 'var(--bg-card)', borderRadius: '12px', overflowX: 'auto' }}>
                <table className="inventory-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                    <thead style={{ background: 'var(--bg-tertiary)' }}>
                        <tr>
                            <th style={{ padding: '15px', textAlign: 'left' }}>Date</th>
                            <th style={{ padding: '15px', textAlign: 'left' }}>Vendeur</th>
                            <th style={{ padding: '15px', textAlign: 'left' }}>Client</th>
                            <th style={{ padding: '15px', textAlign: 'left' }}>Paiement</th>
                            <th style={{ padding: '15px', textAlign: 'right' }}>Montant</th>
                            <th style={{ padding: '15px', textAlign: 'center' }}>Détail</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSales.map(sale => (
                            <tr key={sale.id} className="hover-row" style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '15px' }}>
                                    {sale.createdAt ? new Date(sale.createdAt).toLocaleDateString() + ' ' + new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                </td>
                                <td style={{ padding: '15px' }}>
                                    {sale.sellerName || 'Inconnu'}
                                </td>
                                <td style={{ padding: '15px' }}>
                                    {sale.customerName || ((sale.customerId === null || sale.customerId === undefined) ? 'Client de passage' : 'Client ID: ' + sale.customerId)}
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ fontSize: '0.8rem', padding: '4px 8px', borderRadius: '4px', background: 'var(--bg-tertiary)', fontWeight: 'bold' }}>
                                        {sale.paymentMethod}
                                    </span>
                                </td>
                                <td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold' }}>
                                    {sale.totalAmount.toLocaleString()} F
                                </td>
                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                    <button
                                        className="btn-icon"
                                        onClick={() => openTicket(sale)}
                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--primary-color)' }}
                                    >
                                        <Icon name="search" size={20} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredSales.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                        Aucune vente trouvée pour ces critères.
                    </div>
                )}
            </div>

            {/* TICKET MODAL */}
            {selectedSale && (
                <div className="modal-overlay" onClick={() => setSelectedSale(null)}>
                    <div className="modal-content ticket-modal" onClick={e => e.stopPropagation()}>
                        <div className="ticket-header">
                            <h3>TICKET DE CAISSE</h3>
                            <p style={{ fontSize: '0.9rem', color: '#666' }}>
                                Vente #{selectedSale.id?.slice(0, 8).toUpperCase()}
                            </p>
                            <p style={{ fontSize: '0.9rem', color: '#666' }}>
                                {selectedSale.createdAt ? new Date(selectedSale.createdAt).toLocaleString() : ''}
                            </p>
                            <p style={{ fontSize: '0.9rem', fontWeight: 'bold', marginTop: '10px' }}>
                                Vendeur: {selectedSale.sellerName || 'Employé'}
                            </p>
                        </div>

                        <div className="ticket-body">
                            {selectedSale.items.map((item, idx) => (
                                <div key={idx} className="ticket-row">
                                    <span style={{ flex: 2 }}>{item.productName}</span>
                                    <span style={{ flex: 1, textAlign: 'center' }}>x{item.quantity}</span>
                                    <span style={{ flex: 1, textAlign: 'right' }}>{item.totalPrice.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        <div className="ticket-total">
                            <span>TOTAL</span>
                            <span>{selectedSale.totalAmount.toLocaleString()} FCFA</span>
                        </div>

                        <div style={{ marginTop: '20px', textAlign: 'center' }}>
                            <p style={{ fontSize: '0.8rem' }}>Moyen de paiement: {selectedSale.paymentMethod}</p>
                            {selectedSale.customerName && (
                                <p style={{ fontSize: '0.8rem' }}>Client: {selectedSale.customerName}</p>
                            )}
                            <br />
                            <p style={{ fontStyle: 'italic', fontSize: '0.8rem' }}>Merci de votre visite !</p>
                        </div>

                        <div className="ticket-actions" style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            <button
                                className="btn-secondary"
                                style={{ flex: 1 }}
                                onClick={() => {
                                    if (selectedSale) {
                                        PdfService.generateReceipt(
                                            selectedSale,
                                            currentQuincaillerie?.name || "Adam's Manager",
                                            currentQuincaillerie?.address || "Lomé, Togo",
                                            currentQuincaillerie?.phone || ""
                                        );
                                    }
                                }}
                            >
                                <Icon name="printer" size={18} /> Imprimer PDF
                            </button>
                            <button
                                className="btn-primary"
                                style={{ flex: 1 }}
                                onClick={() => setSelectedSale(null)}
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SalesHistory;
