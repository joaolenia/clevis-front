import React, { useState, useEffect, useRef } from 'react';
import './CadastrarProduto.css';
import { uploadImagem } from '../../services/products/uploadImage';
import { cadastrarProduto } from '../../services/products/cadastroProduto';
import { getAllCategories } from '../../services/category/categoryService';

const CadastrarProduto = ({ onClose, onSave, categoriaPadrao = '' }) => {
    const [nomeProduto, setNomeProduto] = useState('');
    const [preco, setPreco] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState(categoriaPadrao);
    const [imagem, setImagem] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const nomeInputRef = useRef(null);

    useEffect(() => {
        nomeInputRef.current?.focus();

        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(Array.isArray(categoriasDoBackend) ? categoriasDoBackend : []);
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

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImagem(file);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        if (!nomeProduto.trim() || !preco || !categoriaSelecionada || !imagem) {
            setError('Por favor, preencha todos os campos e selecione uma imagem.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const imageData = await uploadImagem(imagem);
            const produtoData = {
                name: nomeProduto.trim(),
                price: parseFloat(preco),
                category: categoriaSelecionada,
                image: imageData.filename,
            };

            await cadastrarProduto(produtoData);
            onSave();
            onClose();
        } catch (err) {
            const erroMensagem =
                err.response?.data?.message || 'Erro ao cadastrar o produto.';
            setError(erroMensagem);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="popup-overlay-cad-prod"
            onClick={() => !loading && onClose()}
        >
            <div
                className="popup-content-cad-prod"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="cad-prod-header">
                    <h2>Cadastrar Produto</h2>
                    <button
                        type="button"
                        className="close-button-cad-prod"
                        onClick={onClose}
                        disabled={loading}
                        title="Fechar (Esc)"
                    >
                        ✕
                    </button>
                </div>

                {error && <p className="cad-prod-error">{error}</p>}

                <form onSubmit={handleSubmit} className="cad-prod-form">
                    <div className="input-group-cad-prod">
                        <label htmlFor="nomeProduto">Nome do Produto</label>
                        <input
                            ref={nomeInputRef}
                            type="text"
                            id="nomeProduto"
                            placeholder="Ex: X-Salada Especial"
                            value={nomeProduto}
                            onChange={(e) => setNomeProduto(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div className="cad-prod-row">
                        <div className="input-group-cad-prod">
                            <label htmlFor="preco">Preço (R$)</label>
                            <input
                                type="number"
                                id="preco"
                                step="0.01"
                                min="0"
                                placeholder="0,00"
                                value={preco}
                                onChange={(e) => setPreco(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        <div className="input-group-cad-prod">
                            <label htmlFor="categoria">Categoria</label>
                            <select
                                id="categoria"
                                value={categoriaSelecionada}
                                onChange={(e) => setCategoriaSelecionada(e.target.value)}
                                disabled={loading}
                            >
                                <option value="">Selecione...</option>
                                {categorias.map((categoria, index) => (
                                    <option key={index} value={categoria}>
                                        {categoria}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="input-group-cad-prod">
                        <label htmlFor="imagem">Imagem do Produto</label>
                        <label htmlFor="imagem" className="cad-prod-upload-box">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="cad-prod-preview-img"
                                />
                            ) : (
                                <div className="cad-prod-upload-placeholder">
                                    <span>📷</span>
                                    <strong>Clique para escolher uma imagem</strong>
                                    <small>PNG, JPG ou WEBP</small>
                                </div>
                            )}
                            <input
                                type="file"
                                id="imagem"
                                accept="image/*"
                                onChange={handleImageChange}
                                disabled={loading}
                                hidden
                            />
                        </label>
                        {imagem && (
                            <span className="cad-prod-file-name">
                                Arquivo: {imagem.name}
                            </span>
                        )}
                    </div>

                    <div className="popup-buttons-cad-prod">
                        <button
                            type="button"
                            className="cancel-button-cad-prod"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="save-button-cad-prod"
                            disabled={loading}
                        >
                            {loading ? 'Salvando...' : 'Salvar Produto'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CadastrarProduto;