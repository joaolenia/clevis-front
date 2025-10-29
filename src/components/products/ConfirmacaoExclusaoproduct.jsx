import React, { useState } from 'react';
import './ConfirmacaoExclusaoproduct.css';

const ConfirmacaoExclusao = ({ produto, onClose, onConfirm }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);  

    const handleConfirm = async () => {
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
        <div className="popup-overlay-confirm">
            <div className="popup-container-confirm">
                <div className="popup-header-confirm">
                    <h3>Confirmação de Exclusão</h3>
                    <button className="close-button-confirm" onClick={onClose}>
                        ✖️
                    </button>
                </div>
                <div className="popup-body-confirm">
                    <p>
                        O produto <strong>{produto.name}</strong> será removido permanentemente. Tem certeza de que deseja continuar?
                    </p>
                </div>

                {error && <p className="error-message">{error}</p>}  

                <div className="popup-footer-confirm">
                    <button className="cancel-button" onClick={onClose} disabled={loading}>
                        Cancelar
                    </button>
                    <button className="confirm-button-delete" onClick={handleConfirm} disabled={loading}>
                        {loading ? 'Deletando...' : 'Confirmar Exclusão'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmacaoExclusao;
