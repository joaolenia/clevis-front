import React, { useState, useEffect, useRef } from 'react';
import './CadastraComanda.css';
import { cadastrarComanda } from '../../services/sales/cadastarComanda';

const CadastrarComanda = ({ onClose, onSave }) => {
    const [nomeComanda, setNomeComanda] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Home' || event.key === 'Escape') {
                event.preventDefault();
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nomeLimpo = nomeComanda.trim();

        if (!nomeLimpo) {
            setError('Por favor, insira um nome para a comanda.');
            inputRef.current?.focus();
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const idComanda = await cadastrarComanda(nomeLimpo);
            onSave(idComanda, nomeLimpo);
            onClose();
        } catch (err) {
            const erroMensagem =
                err.response?.data?.message || 'Erro ao cadastrar comanda.';
            setError(erroMensagem);
            console.error('Erro ao cadastrar comanda:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="popup-overlay-cad-com" onClick={onClose}>
            <div
                className="popup-container-cad-com"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="popup-header-cad-com">
                    <div>
                        <h3>Abrir Comanda</h3>
                        <span className="cad-com-subtitle">
                            Informe o nome do cliente ou número da mesa
                        </span>
                    </div>
                    <button
                        type="button"
                        className="close-button-cad-com"
                        onClick={onClose}
                        title="Fechar (Esc / Home)"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="cad-com-form">
                    <div className="input-container-cad-com">
                        <label htmlFor="nomeComanda">Nome da Comanda</label>
                        <input
                            type="text"
                            id="nomeComanda"
                            value={nomeComanda}
                            onChange={(e) => {
                                setNomeComanda(e.target.value);
                                if (error) setError(null);
                            }}
                            placeholder="Ex: Mesa 04 ou João Silva"
                            ref={inputRef}
                            disabled={loading}
                            autoComplete="off"
                        />
                    </div>

                    {error && <p className="cad-com-error">{error}</p>}

                    <div className="button-container-cad-com">
                        <button
                            type="button"
                            className="cancel-button-cad-com"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar <kbd>Esc</kbd>
                        </button>
                        <button
                            type="submit"
                            className="save-button-cad-com"
                            disabled={loading}
                        >
                            {loading ? 'Salvando...' : 'Abrir Comanda'} <kbd>Enter</kbd>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CadastrarComanda;