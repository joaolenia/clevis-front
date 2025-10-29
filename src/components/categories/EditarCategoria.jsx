import React, { useState } from 'react';
import './EditarCategoria.css';
import { editarCategoria } from '../../services/category/editarCategoria';
import { excluirCategoria } from '../../services/category/excluirCategoria';
import ConfirmacaoExclusao from './ConfirmacaoExclusao';

const EditarCategoria = ({ categoria, onClose, onSave, onDelete }) => {
    const [novoNome, setNovoNome] = useState(categoria);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSave = async () => {
        if (novoNome.trim()) {
            setLoading(true);
            setError(null);
            try {
                await editarCategoria(categoria, novoNome);
                onSave(novoNome);
                console.log(`Categoria editada: ${novoNome}`);
                onClose();
            } catch (err) {
                setError('Erro ao editar a categoria, tente novamente!');
                console.error('Erro ao editar categoria:', err);
            } finally {
                setLoading(false);
            }
        } else {
            alert('Por favor, insira um nome para a categoria');
        }
    };

    const handleDeleteClick = () => {
        setShowConfirm(true);
    };

    const handleDeleteConfirm = async () => {
        setLoading(true);
        setError(null);

        try {
           
            await excluirCategoria(categoria);
            onDelete(categoria); 
            console.log(`Categoria excluída: ${categoria}`);

           
            onClose();
        } catch (err) {
            setError('Erro ao excluir a categoria, tente novamente!');
            console.error('Erro ao excluir categoria:', err);
        } finally {
            setLoading(false);
            setShowConfirm(false); 
        }
    };

    const handleDeleteCancel = () => {
        setShowConfirm(false);
    };

    return (
        <div>
            <div className="popup-overlay-cat-edit">
                <div className="popup-container-cat-edit">
                    <div className="popup-header-cat-edit">
                        <h3>Editar Categoria</h3>
                        <button onClick={onClose} className="close-button-cat-edit">
                            ✖️
                        </button>
                    </div>
                    <div className="input-container-cat-edit">
                        <label>Nome da Categoria</label>
                        <input
                            type="text"
                            value={novoNome}
                            onChange={(e) => setNovoNome(e.target.value)}
                        />
                    </div>

                    {error && <p className="error-message">{error}</p>}

                    <div className="button-container-cat-edit">
                        <button onClick={handleDeleteClick} className="delete-cat-edit">
                            Excluir
                        </button>
                        <button onClick={handleSave} className="save-cat-edit" disabled={loading}>
                            {loading ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </div>
            </div>

            {showConfirm && (
                <ConfirmacaoExclusao
                    onClose={handleDeleteCancel}
                    onConfirm={handleDeleteConfirm}
                />
            )}
        </div>
    );
};

export default EditarCategoria;
