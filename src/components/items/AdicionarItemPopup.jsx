import React, { useState, useEffect, useRef, useCallback } from 'react';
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
    const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');
    const [produtos, setProdutos] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [quantidades, setQuantidades] = useState({});
    const [selecionados, setSelecionados] = useState({});
    const [activeIndex, setActiveIndex] = useState(-1);
    const [lastSelectedProductId, setLastSelectedProductId] = useState(null);
    const [showConfirmPopup, setShowConfirmPopup] = useState(false);
    const [pedido, setPedido] = useState([]);
    const [mensagemErro, setMensagemErro] = useState('');

    const okButtonRef = useRef(null);
    const searchInputRef = useRef(null);
    const cardRefs = useRef({});

    useEffect(() => {
        searchInputRef.current?.focus();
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

    const carregarTodosProdutos = useCallback(async () => {
        try {
            const todosProdutos = await getAllProducts();
            setProdutos(todosProdutos);
            setCategoriaAtiva('Todas');
            setActiveIndex(-1);
            setSelecionados({});
            setLastSelectedProductId(null);
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
        }
    }, []);

    useEffect(() => {
        carregarTodosProdutos();
    }, [carregarTodosProdutos]);

    // Inicializa apenas produtos ainda não mapeados, preservando quantidades já selecionadas
    useEffect(() => {
        if (produtos.length > 0) {
            setQuantidades((prev) => {
                const atualizado = { ...prev };
                produtos.forEach((produto) => {
                    if (atualizado[produto.id] === undefined) {
                        atualizado[produto.id] = 0;
                    }
                });
                return atualizado;
            });
        }
    }, [produtos]);

    const produtosFiltrados = produtos.filter((produto) =>
        produto.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSearchChange = (event) => {
        const query = event.target.value;
        setSearchQuery(query);
        setActiveIndex(-1);
        setSelecionados({});
        setLastSelectedProductId(null);
        onSearch(query);
    };

    const handleIncrementQuantity = useCallback((produtoId) => {
        setQuantidades((prev) => ({
            ...prev,
            [produtoId]: (prev[produtoId] || 0) + 1,
        }));
    }, []);

    const handleDecrementQuantity = useCallback((produtoId) => {
        setQuantidades((prev) => ({
            ...prev,
            [produtoId]: Math.max((prev[produtoId] || 0) - 1, 0),
        }));
    }, []);

    const handleProdutoSelect = (produtoId, index) => {
        setSelecionados((prev) => {
            const jaSelecionado = Boolean(prev[produtoId]);
            if (jaSelecionado) {
                setActiveIndex(-1);
                setLastSelectedProductId(null);
                return {};
            }
            setActiveIndex(index);
            setLastSelectedProductId(produtoId);
            return { [produtoId]: true };
        });
    };

    const handleAddToComanda = useCallback(() => {
        const itemsSelecionados = produtos
            .filter((produto) => (quantidades[produto.id] || 0) > 0)
            .map((produto) => ({
                ...produto,
                quantity: quantidades[produto.id],
            }));

        if (itemsSelecionados.length === 0) {
            setMensagemErro('Por favor, selecione pelo menos um item com quantidade maior que zero!');
            return;
        }

        setMensagemErro('');
        setPedido(itemsSelecionados);
        onSelectItem(itemsSelecionados);
        setShowConfirmPopup(true);
    }, [produtos, quantidades, onSelectItem]);

    const handleCategoriaClick = async (categoria) => {
        try {
            if (categoria === 'Todas') {
                await carregarTodosProdutos();
            } else {
                const produtosDaCategoria = await getProductsByCategory(categoria);
                setProdutos(produtosDaCategoria);
                setCategoriaAtiva(categoria);
                setActiveIndex(-1);
                setSelecionados({});
                setLastSelectedProductId(null);
            }
            searchInputRef.current?.focus();
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
        }
    };

    // Navegação pelos cards com setas esquerda/direita, mantendo apenas o atual selecionado
    const navegarCards = useCallback(
        (direcao) => {
            const total = produtosFiltrados.length;
            if (total === 0) return;

            let proximoIndice;
            if (activeIndex === -1) {
                proximoIndice = direcao === 1 ? 0 : total - 1;
            } else {
                proximoIndice = (activeIndex + direcao + total) % total;
            }

            const proximoProduto = produtosFiltrados[proximoIndice];
            if (!proximoProduto) return;

            setActiveIndex(proximoIndice);
            setLastSelectedProductId(proximoProduto.id);
            setSelecionados({ [proximoProduto.id]: true });

            const cardElement = cardRefs.current[proximoProduto.id];
            if (cardElement) {
                cardElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'nearest',
                });
            }
        },
        [produtosFiltrados, activeIndex]
    );

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (showConfirmPopup) return;

            if (e.ctrlKey && e.key.toLowerCase() === 'b') {
                e.preventDefault();
                searchInputRef.current?.focus();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                navegarCards(1);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                navegarCards(-1);
            } else if (e.key === 'ArrowUp' && lastSelectedProductId) {
                e.preventDefault();
                handleIncrementQuantity(lastSelectedProductId);
            } else if (e.key === 'ArrowDown' && lastSelectedProductId) {
                e.preventDefault();
                handleDecrementQuantity(lastSelectedProductId);
            } else if (e.key === 'Enter') {
                const temItens = Object.values(quantidades).some((qtd) => qtd > 0);
                if (temItens) {
                    e.preventDefault();
                    handleAddToComanda();
                }
            } else if (e.key === 'Home' || e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        showConfirmPopup,
        navegarCards,
        lastSelectedProductId,
        handleIncrementQuantity,
        handleDecrementQuantity,
        handleAddToComanda,
        quantidades,
        onClose,
    ]);

    const formatarPreco = (price) => {
        if (typeof price === 'number') {
            return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }
        return price;
    };

    const totalItensPedido = Object.values(quantidades).reduce((acc, qtd) => acc + qtd, 0);

    return (
        <>
            <div className="adicionar-item-popup-overlay">
                <div className="adicionar-item-popup">
                    <div className="popup-top-bar">
                        <div className="popup-title-group">
                            <h2 className="popup-title">Adicionar Itens</h2>
                            {comandaName && (
                                <span className="popup-comanda-badge">{comandaName}</span>
                            )}
                        </div>

                        <div className="shortcuts-hint">
                            <span><kbd>←</kbd> <kbd>→</kbd> Navegar</span>
                            <span><kbd>↑</kbd> <kbd>↓</kbd> Qtd</span>
                            <span><kbd>Enter</kbd> Confirmar</span>
                            <span><kbd>Ctrl+B</kbd> Buscar</span>
                            <span><kbd>Home</kbd> Fechar</span>
                        </div>

                        <button
                            className="popup-close-button"
                            onClick={onClose}
                            title="Fechar (Home / Esc)"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="popup-content-select">
                        <aside className="popup-categories">
                            <h3 className="categories-title">Categorias</h3>
                            <ul className="categories-list">
                                <li
                                    className={`category-item ${categoriaAtiva === 'Todas' ? 'active' : ''}`}
                                    onClick={() => handleCategoriaClick('Todas')}
                                >
                                    Todas
                                </li>
                                {categorias.map((categoria, index) => (
                                    <li
                                        key={index}
                                        className={`category-item ${categoriaAtiva === categoria ? 'active' : ''}`}
                                        onClick={() => handleCategoriaClick(categoria)}
                                    >
                                        {categoria}
                                    </li>
                                ))}
                            </ul>
                        </aside>

                        <main className="popup-products">
                            <div className="products-header">
                                <input
                                    type="text"
                                    placeholder="Buscar produtos... (Ctrl + B)"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    className="search-input"
                                    ref={searchInputRef}
                                />
                                {searchQuery && (
                                    <button
                                        className="clear-search-button"
                                        onClick={() => {
                                            setSearchQuery('');
                                            setActiveIndex(-1);
                                            setSelecionados({});
                                            setLastSelectedProductId(null);
                                            searchInputRef.current?.focus();
                                        }}
                                        title="Limpar busca"
                                    >
                                        Limpar
                                    </button>
                                )}
                            </div>

                            <div className="products-list">
                                {produtosFiltrados.length === 0 ? (
                                    <div className="empty-products">
                                        Nenhum produto encontrado para "{searchQuery}".
                                    </div>
                                ) : (
                                    produtosFiltrados.map((produto, index) => {
                                        const isSelected = Boolean(selecionados[produto.id]);
                                        const qtd = quantidades[produto.id] || 0;

                                        return (
                                            <div
                                                key={produto.id}
                                                ref={(el) => {
                                                    if (el) cardRefs.current[produto.id] = el;
                                                }}
                                                className={`product-card ${isSelected ? 'selected' : ''} ${qtd > 0 ? 'has-quantity' : ''
                                                    }`}
                                                onClick={() => handleProdutoSelect(produto.id, index)}
                                            >
                                                <div className="product-image-wrapper">
                                                    <img
                                                        src={`http://localhost:3100/uploads/${produto.image}`}
                                                        alt={produto.name}
                                                        className="product-image"
                                                    />
                                                </div>

                                                <div className="product-info">
                                                    <h3 className="product-name">{produto.name}</h3>
                                                    <p className="product-price">
                                                        {formatarPreco(produto.price)}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="product-quantity-overlay increment"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setActiveIndex(index);
                                                        setLastSelectedProductId(produto.id);
                                                        setSelecionados({ [produto.id]: true });
                                                        handleIncrementQuantity(produto.id);
                                                    }}
                                                    title="Adicionar (+)"
                                                >
                                                    +
                                                </button>

                                                <button
                                                    type="button"
                                                    className="product-quantity-overlay decrement"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setActiveIndex(index);
                                                        setLastSelectedProductId(produto.id);
                                                        setSelecionados({ [produto.id]: true });
                                                        handleDecrementQuantity(produto.id);
                                                    }}
                                                    title="Remover (-)"
                                                >
                                                    −
                                                </button>

                                                {qtd > 0 && (
                                                    <div className="product-quantity-counter">
                                                        {qtd}x
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </main>
                    </div>

                    <div className="popup-footer">
                        <div className="order-summary">
                            {totalItensPedido > 0 ? (
                                <span>
                                    <strong>{totalItensPedido}</strong>{' '}
                                    {totalItensPedido === 1 ? 'item selecionado' : 'itens selecionados'}
                                </span>
                            ) : (
                                <span className="order-summary-empty">
                                    Use as setas para selecionar e definir a quantidade
                                </span>
                            )}
                        </div>

                        <button
                            className="ok-button"
                            onClick={handleAddToComanda}
                            ref={okButtonRef}
                        >
                            Confirmar Pedido (OK)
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
                        setActiveIndex(-1);
                        setLastSelectedProductId(null);
                        onClose(); // Fecha o AdicionarItemPopup e retorna direto para /vendas
                    }}
                    onClose={() => {
                        setShowConfirmPopup(false);
                        onClose(); // Fecha ambos ao sair e retorna para /vendas
                    }}
                />
            )}

            {mensagemErro && (
                <div className="mensagem-erro">
                    <span>{mensagemErro}</span>
                    <button onClick={() => setMensagemErro('')}>✕</button>
                </div>
            )}
        </>
    );
};

export default AdicionarItemPopup;