import React, { useState, useEffect, useRef } from 'react';
import './ItemDelete.css';
import { delItensComanda } from '../../services/sales/deleteItens';

const ItemDelete = ({ id, onClose, onConfirm }) => {
    const [senha, setSenha] = useState('');
    const [erroSenha, setErroSenha] = useState(false);
    const [loading, setLoading] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !loading) {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, loading]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        if (senha === '9090') {
            setLoading(true);
            try {
                await delItensComanda(id);
                onConfirm();
            } catch (error) {
                console.error('Erro ao deletar item:', error);
                setLoading(false);
            }
        } else {
            setErroSenha(true);
            setSenha('');
            inputRef.current?.focus();
        }
    };

    return (
        <div
            className="exc-popup-overlay"
            onClick={() => !loading && onClose()}
        >
            <div
                className="exc-popup-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="exc-popup-header">
                    <div className="exc-title-group">
                        <span className="exc-warning-icon">⚠️</span>
                        <h3>Confirmar Exclusão</h3>
                    </div>
                    <button
                        type="button"
                        className="exc-close-button"
                        onClick={onClose}
                        disabled={loading}
                        title="Fechar (Esc)"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="exc-popup-body">
                    <p>
                        Esta ação é irreversível. Digite a senha de autorização para excluir este item da comanda.
                    </p>

                    <input
                        ref={inputRef}
                        type="password"
                        placeholder="Digite a senha"
                        value={senha}
                        onChange={(e) => {
                            setSenha(e.target.value);
                            if (erroSenha) setErroSenha(false);
                        }}
                        className={`exc-password-input ${erroSenha ? 'has-error' : ''}`}
                        disabled={loading}
                    />

                    {erroSenha && (
                        <p className="exc-error-message">
                            Senha incorreta. Tente novamente.
                        </p>
                    )}

                    <div className="exc-popup-footer">
                        <button
                            type="button"
                            className="exc-cancel-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar <kbd>Esc</kbd>
                        </button>
                        <button
                            type="submit"
                            className="exc-confirm-button"
                            disabled={loading}
                        >
                            {loading ? 'Excluindo...' : 'Excluir Item'} <kbd>Enter</kbd>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ItemDelete;