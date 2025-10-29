import React, { useState, useEffect } from 'react';
import './EditarProduto.css';
import { editarProduto } from '../../services/products/editProcuct';
import { uploadImagem } from '../../services/products/uploadImage';
import { getAllCategories } from '../../services/category/categoryService';

const EditarProduto = ({ produto, onClose, onSave }) => {
    const [nomeProduto, setNomeProduto] = useState(produto.name || '');
    const [preco, setPreco] = useState(produto.price || '');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState(produto.category || '');
    const [imagem, setImagem] = useState(null);
    const [categorias, setCategorias] = useState([]);
    const [erro, setErro] = useState(''); 

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories(); 
                setCategorias(categoriasDoBackend);
            } catch (error) {
                console.error('Erro ao obter categorias:', error);
                setErro('Erro ao carregar categorias');
            }
        };
        fetchCategorias();
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImagem(file);
    };

    const handleSave = async () => {
        setErro(''); 
        let imagemUrl = '';

        
        if (imagem) {
            try {
                const imageData = await uploadImagem(imagem);
                imagemUrl = imageData.filename; 
            } catch (error) {
                console.error('Erro ao fazer upload da imagem:', error);
                setErro('Erro ao fazer upload da imagem.');
                return;
            }
        }

        
        const produtoData = {
            name: nomeProduto,
            price: preco ? parseFloat(preco) : undefined,
            category: categoriaSelecionada || undefined,
            image: imagemUrl || undefined,
        };

        try {
          
            await editarProduto(produto.name, produtoData);

          
            onSave();

           
            setNomeProduto('');
            setPreco('');
            setCategoriaSelecionada('');
            setImagem(null);

            
            onClose();
        } catch (error) {
            console.error('Erro ao editar produto:', error);
            setErro(error.response?.data?.message || 'Erro ao editar produto.');
        }
    };

    return (
        <div className="popup-overlay-cad-prod">
            <div className="popup-content-cad-prod">
                <button className="close-button-cad-prod" onClick={onClose}>
                    X
                </button>
                <h2>Editar Produto</h2>

                {erro && <p className="error-message-prod">{erro}</p>} 

                <div className="input-group-cad-prod">
                    <label htmlFor="nomeProduto">Nome do Produto:</label>
                    <input
                        type="text"
                        id="nomeProduto"
                        value={nomeProduto}
                        onChange={(e) => setNomeProduto(e.target.value)}
                    />
                </div>

                <div className="input-group-cad-prod">
                    <label htmlFor="preco">Preço:</label>
                    <input
                        type="number"
                        id="preco"
                        value={preco}
                        onChange={(e) => setPreco(e.target.value)}
                    />
                </div>

                <div className="input-group-cad-prod">
                    <label htmlFor="categoria">Categoria:</label>
                    <select
                        id="categoria"
                        value={categoriaSelecionada}
                        onChange={(e) => setCategoriaSelecionada(e.target.value)}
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
                    />
                    {imagem && <p>Imagem selecionada: {imagem.name}</p>}
                </div>

                <div className="popup-buttons-cad-prod">
                    <button className="save-button-cad-prod" onClick={handleSave}>
                        Salvar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditarProduto;
