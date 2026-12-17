import React, { useState, useEffect, useRef } from 'react';
import './CadastrarExtra.css';
import { getAllCategories } from '../../services/category/categoryService';
import {
    cadastrarAdicional,
    cadastrarSabor,
} from '../../services/products/ExtrasService';

const CadastrarExtra = ({ onClose, onSaved, categoriaPadrao = '' }) => {
    const [titulo, setTitulo] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState(categoriaPadrao);
    const [tipo, setTipo] = useState('Adicional');
    const [preco, setPreco] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [error, setError] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [loading, setLoading] = useState(false);

    const tituloInputRef = useRef(null);

    useEffect(() => {
        tituloInputRef.current?.focus();

        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(
                    Array.isArray(categoriasDoBackend) ? categoriasDoBackend : []
                );
            } catch (err) {
                console.error('Erro ao carregar categorias:', err);
                setError('Erro ao carregar categorias.');
            }
        };
        fetchCategorias();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSave = async (event) => {
        event.preventDefault();
        if (loading) return;

        if (!titulo.trim() || !categoriaSelecionada || !tipo || (tipo === 'Adicional' && !preco)) {
            setError('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        setLoading(true);
        setError('');
        setSucesso('');

        try {
            if (tipo === 'Adicional') {
                await cadastrarAdicional(titulo.trim(), categoriaSelecionada, preco);
            } else {
                await cadastrarSabor(titulo.trim(), categoriaSelecionada);
            }

            setSucesso(`${tipo} "${titulo.trim()}" cadastrado!`);
            setTitulo('');
            setPreco('');
            if (typeof onSaved === 'function') onSaved();
            tituloInputRef.current?.focus();
        } catch (err) {
            console.error('Erro ao cadastrar o extra:', err);
            setError('Erro ao cadastrar o extra.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="popup-overlay-extra"
            onClick={() => !loading && onClose()}
        >
            <div
                className="popup-content-extra"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="cad-extra-header">
                    <h2>Cadastrar Extra</h2>
                    <button
                        type="button"
                        className="close-button-extra"
                        onClick={onClose}
                        disabled={loading}
                    >
                        ✕
                    </button>
                </div>

                {error && <p className="cad-extra-error">{error}</p>}
                {sucesso && <p className="cad-extra-success">{sucesso}</p>}

                <form onSubmit={handleSave} className="cad-extra-form">
                    <div className="input-group-extra">
                        <label htmlFor="titulo-extra">Título</label>
                        <input
                            ref={tituloInputRef}
                            type="text"
                            id="titulo-extra"
                            placeholder="Ex: Bacon Extra ou Morango"
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div className="input-group-extra">
                        <label htmlFor="categoria-extra">Categoria</label>
                        <select
                            id="categoria-extra"
                            value={categoriaSelecionada}
                            onChange={(e) => setCategoriaSelecionada(e.target.value)}
                            disabled={loading}
                        >
                            <option value="">Selecione uma categoria</option>
                            {categorias.map((categoria, index) => (
                                <option key={index} value={categoria}>
                                    {categoria}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group-extra">
                        <label htmlFor="tipo-extra">Tipo</label>
                        <select
                            id="tipo-extra"
                            value={tipo}
                            onChange={(e) => setTipo(e.target.value)}
                            disabled={loading}
                        >
                            <option value="Adicional">Adicional</option>
                            <option value="Sabor">Sabor</option>
                        </select>
                    </div>

                    {tipo === 'Adicional' && (
                        <div className="input-group-extra">
                            <label htmlFor="preco-extra">Preço (R$)</label>
                            <input
                                type="number"
                                id="preco-extra"
                                step="0.01"
                                min="0"
                                placeholder="0,00"
                                value={preco}
                                onChange={(e) => setPreco(e.target.value)}
                                disabled={loading}
                            />
                        </div>
                    )}

                    <div className="popup-buttons-extra">
                        <button
                            type="button"
                            className="cancel-button-extra"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Fechar
                        </button>
                        <button
                            type="submit"
                            className="save-button-extra"
                            disabled={loading}
                        >
                            {loading ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CadastrarExtra;