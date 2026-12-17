import React, { useState, useEffect, useRef } from 'react';
import './CadastrarCategoria.css';
import { cadastrarCategoria } from '../../services/category/cadastrarCategoria';

const CadastrarCategoria = ({ onClose, onSave }) => {
    const [nomeCategoria, setNomeCategoria] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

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

        const nomeLimpo = nomeCategoria.trim();
        if (!nomeLimpo) {
            setError('Por favor, insira um nome para a categoria.');
            inputRef.current?.focus();
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await cadastrarCategoria(nomeLimpo);
            onSave(nomeLimpo);
            onClose();
        } catch (err) {
            const erroMensagem =
                err.response?.data?.message || 'Erro ao cadastrar categoria.';
            setError(erroMensagem);
            console.error('Erro ao cadastrar categoria:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="popup-overlay-cad-cat"
            onClick={() => !loading && onClose()}
        >
            <div
                className="popup-container-cad-cat"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="popup-header-cad-cat">
                    <div>
                        <h3>Nova Categoria</h3>
                        <span className="cad-cat-subtitle">
                            Organize seus produtos no cardápio
                        </span>
                    </div>
                    <button
                        type="button"
                        className="close-button-cad-cat"
                        onClick={onClose}
                        disabled={loading}
                        title="Fechar (Esc)"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="cad-cat-form">
                    <div className="input-container-cad-cat">
                        <label htmlFor="nomeCategoria">Nome da Categoria</label>
                        <input
                            ref={inputRef}
                            type="text"
                            id="nomeCategoria"
                            value={nomeCategoria}
                            onChange={(e) => {
                                setNomeCategoria(e.target.value);
                                if (error) setError(null);
                            }}
                            placeholder="Ex: Bebidas, Lanches, Porções..."
                            disabled={loading}
                            autoComplete="off"
                        />
                    </div>

                    {error && <p className="cad-cat-error">{error}</p>}

                    <div className="button-container-cad-cat">
                        <button
                            type="button"
                            className="cancel-button-cad-cat"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar <kbd>Esc</kbd>
                        </button>
                        <button
                            type="submit"
                            className="save-button-cad-cat"
                            disabled={loading}
                        >
                            {loading ? 'Salvando...' : 'Salvar'} <kbd>Enter</kbd>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CadastrarCategoria;