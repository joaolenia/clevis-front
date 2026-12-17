import React, { useState, useEffect, useRef } from 'react';
import './EditarProduto.css';
import { editarProduto } from '../../services/products/editProcuct';
import { uploadImagem } from '../../services/products/uploadImage';
import { getAllCategories } from '../../services/category/categoryService';

const EditarProduto = ({ produto, onClose, onSave }) => {
    const [nomeProduto, setNomeProduto] = useState(produto.name || '');
    const [preco, setPreco] = useState(produto.price || '');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState(
        produto.category || ''
    );
    const [imagem, setImagem] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(
        produto.image ? `http://localhost:3100/uploads/${produto.image}` : ''
    );
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState('');

    const nomeInputRef = useRef(null);

    useEffect(() => {
        nomeInputRef.current?.focus();

        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(Array.isArray(categoriasDoBackend) ? categoriasDoBackend : []);
            } catch (error) {
                console.error('Erro ao obter categorias:', error);
                setErro('Erro ao carregar categorias.');
            }
        };
        fetchCategorias();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImagem(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        setErro('');
        setLoading(true);
        let imagemUrl = '';

        if (imagem) {
            try {
                const imageData = await uploadImagem(imagem);
                imagemUrl = imageData.filename;
            } catch (error) {
                console.error('Erro ao fazer upload da imagem:', error);
                setErro('Erro ao fazer upload da imagem.');
                setLoading(false);
                return;
            }
        }

        const produtoData = {
            name: nomeProduto.trim(),
            price: preco !== '' ? parseFloat(preco) : undefined,
            category: categoriaSelecionada || undefined,
            image: imagemUrl || undefined,
        };

        try {
            await editarProduto(produto.name, produtoData);
            onSave();
            onClose();
        } catch (error) {
            console.error('Erro ao editar produto:', error);
            setErro(error.response?.data?.message || 'Erro ao editar produto.');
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
                    <h2>Editar Produto</h2>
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

                {erro && <p className="cad-prod-error">{erro}</p>}

                <form onSubmit={handleSubmit} className="cad-prod-form">
                    <div className="input-group-cad-prod">
                        <label htmlFor="editNomeProduto">Nome do Produto</label>
                        <input
                            ref={nomeInputRef}
                            type="text"
                            id="editNomeProduto"
                            value={nomeProduto}
                            onChange={(e) => setNomeProduto(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div className="cad-prod-row">
                        <div className="input-group-cad-prod">
                            <label htmlFor="editPreco">Preço (R$)</label>
                            <input
                                type="number"
                                id="editPreco"
                                step="0.01"
                                min="0"
                                value={preco}
                                onChange={(e) => setPreco(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        <div className="input-group-cad-prod">
                            <label htmlFor="editCategoria">Categoria</label>
                            <select
                                id="editCategoria"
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
                        <label htmlFor="editImagem">Alterar Imagem (opcional)</label>
                        <label htmlFor="editImagem" className="cad-prod-upload-box">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt={nomeProduto}
                                    className="cad-prod-preview-img"
                                    onError={() => setPreviewUrl('')}
                                />
                            ) : (
                                <div className="cad-prod-upload-placeholder">
                                    <span>📷</span>
                                    <strong>Clique para trocar a imagem</strong>
                                </div>
                            )}
                            <input
                                type="file"
                                id="editImagem"
                                accept="image/*"
                                onChange={handleImageChange}
                                disabled={loading}
                                hidden
                            />
                        </label>
                        {imagem && (
                            <span className="cad-prod-file-name">
                                Nova imagem: {imagem.name}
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
                            {loading ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditarProduto;