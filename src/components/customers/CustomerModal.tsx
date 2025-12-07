import React, { useState, useEffect } from 'react';
import { Customer } from '../../types/customer';
import Icon from '../common/Icon';
// Styles are handled by global components.css

interface CustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Partial<Customer>) => Promise<void>;
    initialData?: Customer | null;
}

const CustomerModal: React.FC<CustomerModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
    const [formData, setFormData] = useState<Partial<Customer>>({
        name: '',
        phone: '',
        email: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                name: '',
                phone: '',
                email: '',
                address: ''
            });
        }
    }, [initialData, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit(formData);
            onClose();
        } catch (error) {
            console.error("Error submitting form:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{initialData ? 'Modifier le Client' : 'Nouveau Client'}</h2>
                    <button className="close-button" onClick={onClose}>
                        <Icon name="close" size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: 'var(--spacing-xl)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
                    <div className="form-group">
                        <label>Nom du client *</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Ex: Entreprise BTP, Jean Dupont..."
                            required
                            className="form-control"
                        />
                    </div>

                    <div className="form-group">
                        <label>Téléphone *</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Ex: 77 000 00 00"
                            required
                            className="form-control"
                        />
                    </div>

                    <div className="form-group">
                        <label>Email (Optionnel)</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email || ''}
                            onChange={handleChange}
                            placeholder="client@exemple.com"
                            className="form-control"
                        />
                    </div>

                    <div className="form-group">
                        <label>Adresse (Optionnel)</label>
                        <textarea
                            name="address"
                            value={formData.address || ''}
                            onChange={handleChange}
                            placeholder="Quartier, Ville..."
                            className="form-control"
                            style={{ minHeight: '80px', resize: 'vertical' }}
                        />
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            Annuler
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Enregistrement...' : (initialData ? 'Mettre à jour' : 'Enregistrer le client')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerModal;
