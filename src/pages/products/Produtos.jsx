import React, { useState, useEffect } from 'react';
import './Produtos.css';
import exampleImage from '../img/budHome.png';
import CadastrarCategoria from '../../components/categories/CadastrarCategoria';
import EditarCategoria from '../../components/categories/EditarCategoria';
import CadastrarProduto from '../../components/products/CadastrarProduto';
import EditarProduto from '../../components/products/EditarProduto';
import ConfirmarExclusao from '../../components/products/ConfirmacaoExclusaoproduct';
import { getAllCategories } from '../../services/category/categoryService';
import { getProductsByCategory } from '../../services/products/getBycategory'; 
import { deleteProduct } from '../../services/products/deleteProduct';  
import ListarExtras from '../../components/extras/ListarExtras';
import { useNavigate } from 'react-router-dom';
const Produtos = () => {
    const navigate = useNavigate();
    const [showCategoriaPopup, setShowCategoriaPopup] = useState(false);
    const [showEditCategoriaPopup, setShowEditCategoriaPopup] = useState(false);
    const [showProdutoPopup, setShowProdutoPopup] = useState(false);
    const [showEditProdutoPopup, setShowEditProdutoPopup] = useState(false);
    const [showConfirmExclusaoPopup, setShowConfirmExclusaoPopup] = useState(false);
    const [categorias, setCategorias] = useState([]);
    const [produtos, setProdutos] = useState([]); 
    const [categoriaParaEditar, setCategoriaParaEditar] = useState('');
    const [produtoParaEditar, setProdutoParaEditar] = useState(null);
    const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);
    const [mostrarPopup, setMostrarPopup] = useState(false);
    const [buscaProduto, setBuscaProduto] = useState('');


    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(categoriasDoBackend);
            } catch (error) {
                console.error('Erro ao carregar categorias:', error);
            }
        };

        fetchCategorias();
    }, []);

    const handleCategoriaClick = async (categoria) => {
        try {
            const produtosDaCategoria = await getProductsByCategory(categoria);
            setProdutos(produtosDaCategoria);
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
        }
    };

    const handleSaveCategoria = (nomeCategoria) => {
        setCategorias([...categorias, nomeCategoria]);
        console.log(`Categoria salva: ${nomeCategoria}`);
    };

    const handleEditCategoria = (categoria) => {
        setCategoriaParaEditar(categoria);
        setShowEditCategoriaPopup(true);
    };

    const handleSaveEditCategoria = (novoNome) => {
        setCategorias(
            categorias.map((cat) =>
                cat === categoriaParaEditar ? novoNome : cat
            )
        );
        setShowEditCategoriaPopup(false);
        console.log(`Categoria editada para: ${novoNome}`);
    };

    const handleOpenCadastrarProduto = () => {
        setShowProdutoPopup(true);
    };

    const handleEditProduto = (produto) => {
        setProdutoParaEditar(produto);
        setShowEditProdutoPopup(true);
    };

    const handleConfirmarExclusao = (produto) => {
        setProdutoParaExcluir(produto);
        setShowConfirmExclusaoPopup(true);
    };

    const handleExcluirProduto = async (produto) => {
        setShowConfirmExclusaoPopup(false);
        try {
            await deleteProduct(produto.name); 
            setProdutos(produtos.filter(p => p.id !== produto.id));  
            alert(`Produto ${produto.name} excluído com sucesso!`);
        } catch (error) {
            alert(`Erro ao excluir produto: ${produto.name}`);
            console.error('Erro ao excluir produto:', error);
        }
    };


    const handleBack = () => {
        navigate(-1); 
    };

    const produtosFiltrados = produtos.filter((produto) =>
  produto.name.toLowerCase().includes(buscaProduto.toLowerCase())
);


    return (
        <div className="produtos-container-prod">
            <button className="back-button" onClick={handleBack}>Voltar</button>
            <div className="categories-container-prod">
                <h2 className="categories-title-prod">Categorias</h2>
            

                <ul className="categories-list-prod">
                    {categorias.map((categoria, index) => (
                        <li
                            className="category-item-prod"
                            key={index}
                            onClick={() => handleCategoriaClick(categoria)}
                        >
                            <div className="category-name-prod">
                                {categoria}
                            </div>
                            <span
                                className="edit-category-icon-prod"
                                onClick={(e) => {
                                    e.stopPropagation(); 
                                    handleEditCategoria(categoria); 
                                }}
                                title="Editar Categoria"
                            >
                                ✏️
                            </span>
                        </li>
                    ))}
                </ul>
                <button
                    className="cadastrar-button-prod"
                    onClick={() => setShowCategoriaPopup(true)}
                >
                    Cadastrar Categoria
                </button>
            </div>

            <div className="products-container-prod">
                <div className="products-header-prod">
                     <input
                    type="text"
                    className="input-busca-produto"
                    placeholder="Buscar produto..."
                    value={buscaProduto}
                    onChange={(e) => setBuscaProduto(e.target.value)}
                />
                    <h2 className="products-title-prod">Produtos</h2>
                    <button className="extras-button-prod" onClick={() => setMostrarPopup(true)} >
                        Extras
                    </button>
                    <button className="cadastrar-produto-button-prod" onClick={handleOpenCadastrarProduto}>
                        Cadastrar Produto
                    </button>
                    {mostrarPopup && <ListarExtras onClose={() => setMostrarPopup(false)} onSave={() => console.log("Extra cadastrado")} />}
                </div>
                <div className="products-list-prod">
                    {produtosFiltrados.length > 0 ? (
                        produtosFiltrados.map((produto) => (
                            <div className="product-card-prod" key={produto.id}>
                                <button
                                    className="edit-product-prod"
                                    onClick={() => handleEditProduto(produto)}
                                    title="Editar Produto"
                                >
                                    ✏️
                                </button>
                                <img
                                    src={`http://localhost:3100/uploads/${produto.image}`}
                                    alt={produto.name}
                                    className="product-image-prod"
                                />
                                <div className="product-info-prod">
                                    <h3 className="product-name-prod">{produto.name}</h3>
                                    <p className="product-price-prod">R$ {produto.price}</p>
                                </div>
                                <button
                                    className="delete-button-prod"
                                    onClick={() => handleConfirmarExclusao(produto)}
                                    title="Excluir Produto"
                                >
                                    Excluir
                                </button>
                            </div>
                        ))
                    ) : (
                        <p></p>
                    )}
                </div>
            </div>

            {showCategoriaPopup && (
                <CadastrarCategoria
                    onClose={() => setShowCategoriaPopup(false)}
                    onSave={handleSaveCategoria}
                />
            )}

            {showEditCategoriaPopup && (
                <EditarCategoria
                    categoria={categoriaParaEditar}
                    onClose={() => setShowEditCategoriaPopup(false)}
                    onSave={handleSaveEditCategoria}
                    onDelete={() => setCategorias(categorias.filter(cat => cat !== categoriaParaEditar))}
                />
            )}

            {showProdutoPopup && (
                <CadastrarProduto
                    onClose={() => setShowProdutoPopup(false)}
                    onSave={() => console.log('Produto cadastrado')}
                />
            )}

            {showEditProdutoPopup && (
                <EditarProduto
                    produto={produtoParaEditar}
                    onClose={() => setShowEditProdutoPopup(false)}
                    onSave={() => console.log('Produto editado')}
                />
            )}

            {showConfirmExclusaoPopup && (
                <ConfirmarExclusao
                    produto={produtoParaExcluir}
                    onClose={() => setShowConfirmExclusaoPopup(false)}
                    onConfirm={handleExcluirProduto}
                />
            )}
        </div>
    );
};

export default Produtos;
