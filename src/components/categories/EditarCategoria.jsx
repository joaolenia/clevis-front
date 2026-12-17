import React, { useState, useEffect, useRef } from 'react';
import './EditarCategoria.css';
import { editarCategoria } from '../../services/category/editarCategoria';
import { excluirCategoria } from '../../services/category/excluirCategoria';
import ConfirmacaoExclusao from './ConfirmacaoExclusao';

const EditarCategoria = ({ categoria, onClose, onSave, onDelete }) => {
    const [novoNome, setNovoNome] = useState(categoria || '');
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !showConfirm && !loading) {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, showConfirm, loading]);

    const handleSave = async (e) => {
        e.preventDefault();
        if (loading) return;

        const nomeLimpo = novoNome.trim();
        if (!nomeLimpo) {
            setError('Por favor, insira um nome para a categoria.');
            inputRef.current?.focus();
            return;
        }

        setLoading(true);
        setError(null);
        try {
            await editarCategoria(categoria, nomeLimpo);
            onSave(nomeLimpo);
            onClose();
        } catch (err) {
            setError('Erro ao editar a categoria, tente novamente!');
            console.error('Erro ao editar categoria:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (loading) return;
        setLoading(true);
        setError(null);

        try {
            await excluirCategoria(categoria);
            onDelete(categoria);
            onClose();
        } catch (err) {
            setError('Erro ao excluir a categoria, tente novamente!');
            console.error('Erro ao excluir categoria:', err);
        } finally {
            setLoading(false);
            setShowConfirm(false);
        }
    };

    return (
        <>
            <div
                className="popup-overlay-cat-edit"
                onClick={() => !loading && !showConfirm && onClose()}
            >
                <div
                    className="popup-container-cat-edit"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="popup-header-cat-edit">
                        <div>
                            <h3>Editar Categoria</h3>
                            <span className="cat-edit-subtitle">
                                Renomeie ou remova a categoria "{categoria}"
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="close-button-cat-edit"
                            disabled={loading}
                            title="Fechar (Esc)"
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSave} className="cat-edit-form">
                        <div className="input-container-cat-edit">
                            <label htmlFor="editNomeCategoria">Nome da Categoria</label>
                            <input
                                ref={inputRef}
                                id="editNomeCategoria"
                                type="text"
                                value={novoNome}
                                onChange={(e) => {
                                    setNovoNome(e.target.value);
                                    if (error) setError(null);
                                }}
                                disabled={loading}
                                autoComplete="off"
                            />
                        </div>

                        {error && <p className="cat-edit-error">{error}</p>}

                        <div className="button-container-cat-edit">
                            <button
                                type="button"
                                onClick={() => setShowConfirm(true)}
                                className="delete-cat-edit"
                                disabled={loading}
                            >
                                Excluir
                            </button>

                            <div className="cat-edit-right-actions">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="cancel-cat-edit"
                                    disabled={loading}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="save-cat-edit"
                                    disabled={loading}
                                >
                                    {loading ? 'Salvando...' : 'Salvar'} <kbd>Enter</kbd>
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {showConfirm && (
                <ConfirmacaoExclusao
                    loading={loading}
                    onClose={() => setShowConfirm(false)}
                    onConfirm={handleDeleteConfirm}
                />
            )}
        </>
    );
};

export default EditarCategoria;