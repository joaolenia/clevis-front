import React, { useState, useEffect } from 'react';
import './ConfirmacaoExclusaoproduct.css';

const ConfirmacaoExclusao = ({ produto, onClose, onConfirm }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !loading) onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, loading]);

    const handleConfirm = async () => {
        if (loading) return;
        setLoading(true);
        setError(null);

        try {
            await onConfirm(produto);
            onClose();
        } catch (err) {
            setError('Erro ao deletar o produto. Tente novamente.');
            console.error('Erro ao deletar o produto:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="popup-overlay-confirm"
            onClick={() => !loading && onClose()}
        >
            <div
                className="popup-container-confirm"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="popup-header-confirm">
                    <div className="confirm-title-group">
                        <span>⚠️</span>
                        <h3>Excluir Produto</h3>
                    </div>
                    <button
                        type="button"
                        className="close-button-confirm"
                        onClick={onClose}
                        disabled={loading}
                    >
                        ✕
                    </button>
                </div>

                <div className="popup-body-confirm">
                    <p>
                        O produto <strong>{produto.name}</strong> será removido permanentemente do cardápio. Deseja continuar?
                    </p>
                </div>

                {error && <p className="confirm-error-msg">{error}</p>}

                <div className="popup-footer-confirm">
                    <button
                        type="button"
                        className="cancel-button-confirm"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        className="confirm-button-delete"
                        onClick={handleConfirm}
                        disabled={loading}
                    >
                        {loading ? 'Excluindo...' : 'Confirmar Exclusão'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmacaoExclusao;