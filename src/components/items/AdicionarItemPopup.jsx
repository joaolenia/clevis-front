import React, { useState, useEffect, useRef } from 'react';
import './AdicionarItemPopup.css';
import { getAllCategories } from '../../services/category/categoryService';
import { getProductsByCategory } from '../../services/products/getBycategory';
import ConfirmarPedidoPopup from '../pedido/ConfirmarPedidoPopup';
import { getAllProducts } from '../../services/sales/getAllProdutos';

const AdicionarItemPopup = ({
    comandaId,
    comandaName,
    onClose = () => { },
    onSearch = () => { },
    onSelectItem = () => { },
}) => {
    const [categorias, setCategorias] = useState([]);
    const [produtos, setProdutos] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [quantidades, setQuantidades] = useState({});
    const [selecionados, setSelecionados] = useState({});
    const [showConfirmPopup, setShowConfirmPopup] = useState(false);
    const [pedido, setPedido] = useState([]);
    const [lastSelectedProductId, setLastSelectedProductId] = useState(null);
    const [mensagemErro, setMensagemErro] = useState('');


    const okButtonRef = useRef(null);
    const searchInputRef = useRef(null);

    useEffect(() => {
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, []);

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

    useEffect(() => {
        const fetchProdutos = async () => {
            try {
                const todosProdutos = await getAllProducts();
                setProdutos(todosProdutos);
            } catch (error) {
                console.error('Erro ao carregar produtos:', error);
            }
        };

        fetchProdutos();
    }, []);

    useEffect(() => {
        if (produtos.length > 0) {
            const inicial = produtos.reduce((acc, produto) => {
                acc[produto.id] = 0;
                return acc;
            }, {});
            setQuantidades(inicial);
        }
    }, [produtos]);

    const handleSearchChange = (event) => {
        const query = event.target.value;
        setSearchQuery(query);
        onSearch(query);
    };

    const handleIncrementQuantity = (produtoId) => {
        setQuantidades((prev) => ({
            ...prev,
            [produtoId]: (prev[produtoId] || 0) + 1,
        }));
    };

    const handleDecrementQuantity = (produtoId) => {
        setQuantidades((prev) => ({
            ...prev,
            [produtoId]: Math.max((prev[produtoId] || 0) - 1, 0),
        }));
    };

    const handleProdutoSelect = (produtoId) => {
        setSelecionados((prev) => {
            const novoSelecionado = { ...prev };
            if (novoSelecionado[produtoId]) {
                delete novoSelecionado[produtoId];
            } else {
                novoSelecionado[produtoId] = true;
            }
            setLastSelectedProductId(produtoId);
            return novoSelecionado;
        });
    };

    const handleAddToComanda = () => {
        const itemsSelecionados = produtos
            .filter((produto) => selecionados[produto.id] && quantidades[produto.id] > 0)
            .map((produto) => ({
                ...produto,
                quantity: quantidades[produto.id],
            }));

        if (itemsSelecionados.length === 0) {
            setMensagemErro('Por favor, selecione pelo menos um item para adicionar à comanda!');
            return;
        }

        setPedido(itemsSelecionados);
        onSelectItem(itemsSelecionados);
        setShowConfirmPopup(true);

    };

    const produtosFiltrados = produtos.filter((produto) =>
        produto.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCategoriaClick = async (categoria) => {
        try {
            const produtosDaCategoria = await getProductsByCategory(categoria);
            setProdutos(produtosDaCategoria);
            searchInputRef.current?.focus();
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey && e.key === 'b') {
                document.querySelector('.search-input').focus();
            }
            else if (e.key === 'ArrowUp' && lastSelectedProductId) {
                handleIncrementQuantity(lastSelectedProductId);
            } else if (e.key === 'ArrowDown' && lastSelectedProductId) {
                handleDecrementQuantity(lastSelectedProductId);
            }
            else if (e.key === 'Home') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [lastSelectedProductId]);

    return (
        <>
            <div className="adicionar-item-popup-overlay">
                <div className="adicionar-item-popup">
                    <button className="popup-close-button" onClick={onClose}>
                        ✖
                    </button>

                    <div className="popup-content-select">
                        <div className="popup-categories">
                            <h2 className="categories-title">Categorias</h2>
                            <ul className="categories-list">
                                {categorias.map((categoria, index) => (
                                    <li
                                        key={index}
                                        className="category-item"
                                        onClick={() => handleCategoriaClick(categoria)}
                                    >
                                        {categoria}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="popup-products">
                            <div className="products-header">
                                <input
                                    type="text"
                                    placeholder="Buscar produtos..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    className="search-input"
                                    ref={searchInputRef}
                                />

                            </div>
                            <div className="products-list">
                                {produtosFiltrados.map((produto) => (
                                    <div
                                        key={produto.id}
                                        className={`product-card ${selecionados[produto.id] ? 'selected' : ''}`}
                                        onClick={() => handleProdutoSelect(produto.id)}
                                    >
                                        <img
                                            src={`http://localhost:3100/uploads/${produto.image}`}
                                            alt={produto.name}
                                            className="product-image"
                                        />
                                        <div className="product-info">
                                            <h3 className="product-name">{produto.name}</h3>
                                            <p className="product-price">{produto.price}</p>
                                        </div>

                                        <div
                                            className="product-quantity-overlay increment"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleIncrementQuantity(produto.id);
                                            }}
                                        >
                                            +
                                        </div>


                                        <div
                                            className="product-quantity-overlay decrement"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDecrementQuantity(produto.id);
                                            }}
                                        >
                                            -
                                        </div>


                                        {quantidades[produto.id] > 0 && (
                                            <div className="product-quantity-counter">
                                                {quantidades[produto.id]}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button
                            className="ok-button"
                            onClick={handleAddToComanda}
                            ref={okButtonRef}
                        >
                            OK
                        </button>
                    </div>
                </div>
            </div>

            {showConfirmPopup && (
                <ConfirmarPedidoPopup
                    pedido={pedido}
                    comandaId={comandaId}
                    comandaName={comandaName}
                    onConfirm={() => {
                        setShowConfirmPopup(false);
                        setSelecionados({});
                        setQuantidades({});
                        searchInputRef.current?.focus();
                    }}
                    onClose={() => {
                        setShowConfirmPopup(false);
                        searchInputRef.current?.focus();
                    }}
                />
            )}
            {mensagemErro && (
                <div className="mensagem-erro">
                    {mensagemErro}
                    <button onClick={() => setMensagemErro('')}>x</button>
                </div>
            )}
        </>
    );
};

export default AdicionarItemPopup;
