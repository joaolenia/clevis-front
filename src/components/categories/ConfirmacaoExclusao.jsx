import React, { useEffect } from 'react';
import './ConfirmacaoExclusao.css';

const ConfirmacaoExclusao = ({ onClose, onConfirm, loading = false }) => {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !loading) {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, loading]);

    return (
        <div
            className="popup-overlay-del-cat"
            onClick={() => !loading && onClose()}
        >
            <div
                className="popup-container-del-cat"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="popup-header-del-cat">
                    <div className="del-cat-title-group">
                        <span>⚠️</span>
                        <h3>Excluir Categoria</h3>
                    </div>
                    <button
                        type="button"
                        className="close-button-del-cat"
                        onClick={onClose}
                        disabled={loading}
                        title="Fechar (Esc)"
                    >
                        ✕
                    </button>
                </div>

                <div className="popup-body-del-cat">
                    <p>
                        <strong>Atenção!</strong> Esta ação é crítica e irreversível. Ao excluir esta categoria,{' '}
                        <strong>todos os produtos relacionados a ela também serão removidos permanentemente</strong>.
                    </p>
                    <p className="del-cat-question">
                        Tem certeza de que deseja continuar?
                    </p>
                </div>

                <div className="popup-footer-del-cat">
                    <button
                        type="button"
                        className="cancel-button-del-cat"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancelar <kbd>Esc</kbd>
                    </button>
                    <button
                        type="button"
                        className="confirm-button-del-cat"
                        onClick={onConfirm}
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