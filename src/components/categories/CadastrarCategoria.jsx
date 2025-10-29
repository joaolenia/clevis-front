import React, { useState } from 'react';
import './CadastrarCategoria.css';
import { cadastrarCategoria } from '../../services/category/cadastrarCategoria';

const CadastrarCategoria = ({ onClose, onSave }) => {
    const [nomeCategoria, setNomeCategoria] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null); 

    const handleChange = (e) => {
        setNomeCategoria(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (nomeCategoria.trim()) {
            setLoading(true);
            setError(null); 

            try {
                await cadastrarCategoria(nomeCategoria);

                onSave(nomeCategoria); 
                onClose(); 

            } catch (err) {
               
                const erroMensagem = err.response?.data?.message || 'Erro ao cadastrar categoria';
                setError(erroMensagem); 
                console.error('Erro ao cadastrar categoria:', err);
            } finally {
                setLoading(false);
            }
        } else {
            setError('Por favor, insira um nome para a categoria');
        }
    };

    return (
        <div className="popup-overlay-cad-cat">
            <div className="popup-container-cad-cat">
                <div className="popup-header-cad-cat">
                    <h3>Cadastrar Categoria</h3>
                    <button className="close-button-cad-cat" onClick={onClose}>
                        ✖️
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="input-container-cad-cat">
                        <label htmlFor="nomeCategoria">Nome da Categoria</label>
                        <input
                            type="text"
                            id="nomeCategoria"
                            value={nomeCategoria}
                            onChange={handleChange}
                            placeholder="Digite o nome da categoria"
                            required
                        />
                    </div>

                    {error && <p className="error-message">{error}</p>}  

                    <div className="button-container-cad-cat">
                        <button type="submit" className="save-button-cad-cat" disabled={loading}>
                            {loading ? 'Salvando...' : 'Salvar'}
                        </button>
                        <button type="button" className="cancel-button-cad-cat" onClick={onClose}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CadastrarCategoria;
