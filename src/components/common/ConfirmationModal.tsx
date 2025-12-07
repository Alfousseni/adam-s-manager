import React from 'react';
import Icon from './Icon';

interface ConfirmationModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    isDangerous?: boolean; // Si true, bouton rouge (suppression)
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    title,
    message,
    confirmLabel = 'Confirmer',
    cancelLabel = 'Annuler',
    isDangerous = false,
    onConfirm,
    onCancel
}) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onCancel} style={{ zIndex: 10000 }}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginBottom: 'var(--spacing-md)',
                    color: isDangerous ? 'var(--danger-color)' : 'var(--primary-color)'
                }}>
                    <Icon name={isDangerous ? 'trash' : 'box'} size={48} />
                </div>

                <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{title}</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
                    {message}
                </p>

                <div className="modal-footer" style={{ justifyContent: 'center' }}>
                    <button className="btn-secondary" onClick={onCancel} style={{ flex: 1 }}>
                        {cancelLabel}
                    </button>
                    <button
                        className={isDangerous ? 'btn-danger' : 'btn-primary'}
                        onClick={onConfirm}
                        style={{ flex: 1, backgroundColor: isDangerous ? 'var(--danger-color)' : '' }}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
