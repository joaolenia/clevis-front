import React, { useState, useEffect } from 'react';
import './CadastrarProduto.css';
import { uploadImagem } from '../../services/products/uploadImage';
import { cadastrarProduto } from '../../services/products/cadastroProduto'; 
import { getAllCategories } from '../../services/category/categoryService';

const CadastrarProduto = ({ onClose, onSave }) => {
    const [nomeProduto, setNomeProduto] = useState('');
    const [preco, setPreco] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
    const [imagem, setImagem] = useState(null);
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(categoriasDoBackend);
            } catch (err) {
                console.error('Erro ao carregar categorias:', err);
                setError('Erro ao carregar categorias');
            }
        };
        fetchCategorias();
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImagem(file);
    };

    const handleSave = async () => {
        if (nomeProduto && preco && categoriaSelecionada && imagem) {
            setLoading(true);
            setError(''); 

            try {
                const imageData = await uploadImagem(imagem);
                const produtoData = {
                    name: nomeProduto,
                    price: parseFloat(preco),
                    category: categoriaSelecionada,
                    image: imageData.filename, 
                };

                await cadastrarProduto(produtoData);

                onSave(); 

                setNomeProduto('');
                setPreco('');
                setCategoriaSelecionada('');
                setImagem(null);

            } catch (err) {
                const erroMensagem = err.response?.data?.message || 'Erro ao cadastrar o produto';
                setError(erroMensagem); 
            } finally {
                setLoading(false);
            }
        } else {
            setError('Por favor, preencha todos os campos.');
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSave();
        }
    };

    return (
        <div className="popup-overlay-cad-prod">
            <div className="popup-content-cad-prod">
                <button className="close-button-cad-prod" onClick={onClose}>
                    X
                </button>
                <h2>Cadastrar Produto</h2>

                {error && <p className="error-message">{error}</p>}

                <div className="input-group-cad-prod">
                    <label htmlFor="nomeProduto">Nome do Produto:</label>
                    <input
                        type="text"
                        id="nomeProduto"
                        value={nomeProduto}
                        onChange={(e) => setNomeProduto(e.target.value)}
                        onKeyDown={handleKeyDown} 
                    />
                </div>

                <div className="input-group-cad-prod">
                    <label htmlFor="preco">Preço:</label>
                    <input
                        type="number"
                        id="preco"
                        value={preco}
                        onChange={(e) => setPreco(e.target.value)}
                        onKeyDown={handleKeyDown} 
                    />
                </div>

                <div className="input-group-cad-prod">
                    <label htmlFor="categoria">Categoria:</label>
                    <select
                        id="categoria"
                        value={categoriaSelecionada}
                        onChange={(e) => setCategoriaSelecionada(e.target.value)}
                        onKeyDown={handleKeyDown} 
                    >
                        <option value="">Selecione uma categoria</option>
                        {categorias.map((categoria, index) => (
                            <option key={index} value={categoria}>
                                {categoria}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="input-group-cad-prod">
                    <label htmlFor="imagem">Imagem:</label>
                    <input
                        type="file"
                        id="imagem"
                        onChange={handleImageChange}
                        onKeyDown={handleKeyDown} 
                    />
                    {imagem && <p>Imagem selecionada: {imagem.name}</p>}
                </div>

                <div className="popup-buttons-cad-prod">
                    <button className="save-button-cad-prod" onClick={handleSave} disabled={loading}>
                        {loading ? 'Salvando...' : 'Salvar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CadastrarProduto;
