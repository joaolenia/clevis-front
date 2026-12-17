import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import './Produtos.css';
import CadastrarCategoria from '../../components/categories/CadastrarCategoria';
import EditarCategoria from '../../components/categories/EditarCategoria';
import CadastrarProduto from '../../components/products/CadastrarProduto';
import EditarProduto from '../../components/products/EditarProduto';
import ConfirmarExclusao from '../../components/products/ConfirmacaoExclusaoproduct';
import ListarExtras from '../../components/extras/ListarExtras';
import { getAllCategories } from '../../services/category/categoryService';
import { getProductsByCategory } from '../../services/products/getBycategory';
import { getAllProducts } from '../../services/sales/getAllProdutos';
import { deleteProduct } from '../../services/products/deleteProduct';
import { useNavigate } from 'react-router-dom';

const formatarMoeda = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

const Produtos = () => {
    const navigate = useNavigate();
    const buscaInputRef = useRef(null);

    const [categorias, setCategorias] = useState([]);
    const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');
    const [produtos, setProdutos] = useState([]);
    const [carregandoProdutos, setCarregandoProdutos] = useState(false);
    const [imagensQuebradas, setImagensQuebradas] = useState({});

    const [buscaProduto, setBuscaProduto] = useState('');
    const [ordenacao, setOrdenacao] = useState('nome'); // 'nome' | 'menor_preco' | 'maior_preco'
    const [toast, setToast] = useState(null); // { tipo: 'sucesso' | 'erro', texto: string }

    const [showCategoriaPopup, setShowCategoriaPopup] = useState(false);
    const [showEditCategoriaPopup, setShowEditCategoriaPopup] = useState(false);
    const [showProdutoPopup, setShowProdutoPopup] = useState(false);
    const [showEditProdutoPopup, setShowEditProdutoPopup] = useState(false);
    const [showConfirmExclusaoPopup, setShowConfirmExclusaoPopup] = useState(false);
    const [mostrarExtrasPopup, setMostrarExtrasPopup] = useState(false);

    const [categoriaParaEditar, setCategoriaParaEditar] = useState('');
    const [produtoParaEditar, setProdutoParaEditar] = useState(null);
    const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);

    const mostrarToast = useCallback((texto, tipo = 'sucesso') => {
        setToast({ texto, tipo });
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(timer);
    }, [toast]);

    const carregarCategorias = useCallback(async () => {
        try {
            const categoriasDoBackend = await getAllCategories();
            setCategorias(Array.isArray(categoriasDoBackend) ? categoriasDoBackend : []);
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
            mostrarToast('Erro ao carregar categorias.', 'erro');
        }
    }, [mostrarToast]);

    const carregarProdutos = useCallback(
        async (categoria = 'Todas') => {
            setCarregandoProdutos(true);
            setCategoriaAtiva(categoria);
            try {
                const lista =
                    categoria === 'Todas'
                        ? await getAllProducts()
                        : await getProductsByCategory(categoria);
                setProdutos(Array.isArray(lista) ? lista : []);
            } catch (error) {
                console.error('Erro ao carregar produtos:', error);
                mostrarToast('Erro ao carregar produtos.', 'erro');
                setProdutos([]);
            } finally {
                setCarregandoProdutos(false);
            }
        },
        [mostrarToast]
    );

    useEffect(() => {
        carregarCategorias();
        carregarProdutos('Todas');
    }, [carregarCategorias, carregarProdutos]);

    // Atalhos rápidos da tela de Produtos
    const algumModalAberto =
        showCategoriaPopup ||
        showEditCategoriaPopup ||
        showProdutoPopup ||
        showEditProdutoPopup ||
        showConfirmExclusaoPopup ||
        mostrarExtrasPopup;

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (algumModalAberto) return;

            if (e.ctrlKey && e.key.toLowerCase() === 'f') {
                e.preventDefault();
                buscaInputRef.current?.focus();
            } else if (e.key === 'F2') {
                e.preventDefault();
                setShowProdutoPopup(true);
            } else if (e.key === 'F3') {
                e.preventDefault();
                setShowCategoriaPopup(true);
            } else if (e.key === 'F4') {
                e.preventDefault();
                setMostrarExtrasPopup(true);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [algumModalAberto]);

    const handleSaveCategoria = (nomeCategoria) => {
        setCategorias((prev) => [...prev, nomeCategoria]);
        mostrarToast(`Categoria "${nomeCategoria}" cadastrada!`);
    };

    const handleEditCategoria = (categoria) => {
        setCategoriaParaEditar(categoria);
        setShowEditCategoriaPopup(true);
    };

    const handleSaveEditCategoria = (novoNome) => {
        setCategorias((prev) =>
            prev.map((cat) => (cat === categoriaParaEditar ? novoNome : cat))
        );
        if (categoriaAtiva === categoriaParaEditar) {
            setCategoriaAtiva(novoNome);
        }
        setShowEditCategoriaPopup(false);
        mostrarToast(`Categoria atualizada para "${novoNome}".`);
    };

    const handleExcluirProduto = async (produto) => {
        setShowConfirmExclusaoPopup(false);
        try {
            await deleteProduct(produto.name);
            setProdutos((prev) => prev.filter((p) => p.id !== produto.id));
            mostrarToast(`Produto "${produto.name}" excluído com sucesso!`);
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            mostrarToast(`Erro ao excluir produto: ${produto.name}`, 'erro');
        }
    };

    const produtosFiltrados = useMemo(() => {
        const termo = buscaProduto.trim().toLowerCase();
        const filtrados = termo
            ? produtos.filter((p) =>
                  String(p.name || '').toLowerCase().includes(termo)
              )
            : produtos;

        return [...filtrados].sort((a, b) => {
            if (ordenacao === 'menor_preco') {
                return (Number(a.price) || 0) - (Number(b.price) || 0);
            }
            if (ordenacao === 'maior_preco') {
                return (Number(b.price) || 0) - (Number(a.price) || 0);
            }
            return String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR');
        });
    }, [produtos, buscaProduto, ordenacao]);

    return (
        <div className="produtos-container-prod">
            {/* SIDEBAR DE CATEGORIAS */}
            <aside className="categories-container-prod">
                <div className="prod-sidebar-top">
                    <button
                        type="button"
                        className="prod-back-button"
                        onClick={() => navigate(-1)}
                    >
                        ← Voltar
                    </button>
                    <span className="prod-count-badge">
                        {categorias.length} {categorias.length === 1 ? 'categoria' : 'categorias'}
                    </span>
                </div>

                <h2 className="categories-title-prod">Categorias</h2>

                <ul className="categories-list-prod">
                    <li
                        className={`category-item-prod ${
                            categoriaAtiva === 'Todas' ? 'active' : ''
                        }`}
                        onClick={() => carregarProdutos('Todas')}
                    >
                        <div className="category-name-prod">Todos os Produtos</div>
                    </li>

                    {categorias.map((categoria, index) => (
                        <li
                            className={`category-item-prod ${
                                categoriaAtiva === categoria ? 'active' : ''
                            }`}
                            key={index}
                            onClick={() => carregarProdutos(categoria)}
                        >
                            <div className="category-name-prod">{categoria}</div>
                            <button
                                type="button"
                                className="edit-category-icon-prod"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditCategoria(categoria);
                                }}
                                title="Editar Categoria"
                            >
                                🖋️
                            </button>
                        </li>
                    ))}
                </ul>

                <button
                    type="button"
                    className="cadastrar-button-prod"
                    onClick={() => setShowCategoriaPopup(true)}
                >
                    + Nova Categoria <kbd>F3</kbd>
                </button>
            </aside>

            {/* PAINEL PRINCIPAL DE PRODUTOS */}
            <main className="products-container-prod">
                <div className="prod-shortcuts-bar">
                    <span><kbd>Ctrl+F</kbd> Buscar</span>
                    <span><kbd>F2</kbd> Novo Produto</span>
                    <span><kbd>F3</kbd> Nova Categoria</span>
                    <span><kbd>F4</kbd> Extras &amp; Sabores</span>
                </div>

                <div className="products-header-prod">
                    <div className="prod-header-title-group">
                        <h2 className="products-title-prod">
                            {categoriaAtiva === 'Todas' ? 'Todos os Produtos' : categoriaAtiva}
                        </h2>
                        <span className="prod-items-count">
                            {produtosFiltrados.length}{' '}
                            {produtosFiltrados.length === 1 ? 'item' : 'itens'}
                        </span>
                    </div>

                    <div className="prod-header-controls">
                        <div className="prod-search-wrapper">
                            <input
                                ref={buscaInputRef}
                                type="text"
                                className="input-busca-produto"
                                placeholder="Buscar produto... (Ctrl+F)"
                                value={buscaProduto}
                                onChange={(e) => setBuscaProduto(e.target.value)}
                            />
                            {buscaProduto && (
                                <button
                                    type="button"
                                    className="prod-clear-search"
                                    onClick={() => setBuscaProduto('')}
                                    title="Limpar busca"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <select
                            className="prod-sort-select"
                            value={ordenacao}
                            onChange={(e) => setOrdenacao(e.target.value)}
                        >
                            <option value="nome">Ordenar: Nome (A–Z)</option>
                            <option value="menor_preco">Menor preço</option>
                            <option value="maior_preco">Maior preço</option>
                        </select>

                        <button
                            type="button"
                            className="extras-button-prod"
                            onClick={() => setMostrarExtrasPopup(true)}
                        >
                            Extras <kbd>F4</kbd>
                        </button>

                        <button
                            type="button"
                            className="cadastrar-produto-button-prod"
                            onClick={() => setShowProdutoPopup(true)}
                        >
                            + Novo Produto <kbd>F2</kbd>
                        </button>
                    </div>
                </div>

                <div className="products-list-prod">
                    {carregandoProdutos ? (
                        <div className="prod-empty-state">Carregando produtos...</div>
                    ) : produtosFiltrados.length > 0 ? (
                        produtosFiltrados.map((produto) => {
                            const semImagem =
                                !produto.image || imagensQuebradas[produto.id];

                            return (
                                <div className="product-card-prod" key={produto.id}>
                                    <button
                                        type="button"
                                        className="edit-product-prod"
                                        onClick={() => {
                                            setProdutoParaEditar(produto);
                                            setShowEditProdutoPopup(true);
                                        }}
                                        title="Editar Produto"
                                    >
                                         🖋️
                                    </button>

                                    <div className="product-image-box-prod">
                                        {semImagem ? (
                                            <div className="product-image-fallback">
                                                <span>📦</span>
                                                <small>Sem imagem</small>
                                            </div>
                                        ) : (
                                            <img
                                                src={`http://localhost:3100/uploads/${produto.image}`}
                                                alt={produto.name}
                                                className="product-image-prod"
                                                onError={() =>
                                                    setImagensQuebradas((prev) => ({
                                                        ...prev,
                                                        [produto.id]: true,
                                                    }))
                                                }
                                            />
                                        )}
                                    </div>

                                    <div className="product-info-prod">
                                        {produto.category && (
                                            <span className="product-category-tag">
                                                {produto.category}
                                            </span>
                                        )}
                                        <h3 className="product-name-prod">{produto.name}</h3>
                                        <p className="product-price-prod">
                                            {formatarMoeda(produto.price)}
                                        </p>
                                    </div>

                                    <div className="product-card-actions">
                                        <button
                                            type="button"
                                            className="card-edit-btn-prod"
                                            onClick={() => {
                                                setProdutoParaEditar(produto);
                                                setShowEditProdutoPopup(true);
                                            }}
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            className="delete-button-prod"
                                            onClick={() => {
                                                setProdutoParaExcluir(produto);
                                                setShowConfirmExclusaoPopup(true);
                                            }}
                                            title="Excluir Produto"
                                        >
                                            Excluir
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="prod-empty-state">
                            {buscaProduto
                                ? `Nenhum produto encontrado para "${buscaProduto}".`
                                : 'Nenhum produto cadastrado nesta categoria.'}
                        </div>
                    )}
                </div>
            </main>

            {/* MODAIS */}
            {mostrarExtrasPopup && (
                <ListarExtras onClose={() => setMostrarExtrasPopup(false)} />
            )}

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
                    onDelete={() => {
                        setCategorias((prev) =>
                            prev.filter((cat) => cat !== categoriaParaEditar)
                        );
                        if (categoriaAtiva === categoriaParaEditar) {
                            carregarProdutos('Todas');
                        }
                        mostrarToast(`Categoria "${categoriaParaEditar}" removida.`);
                    }}
                />
            )}

            {showProdutoPopup && (
                <CadastrarProduto
                    categoriaPadrao={categoriaAtiva !== 'Todas' ? categoriaAtiva : ''}
                    onClose={() => setShowProdutoPopup(false)}
                    onSave={() => {
                        carregarProdutos(categoriaAtiva);
                        mostrarToast('Produto cadastrado com sucesso!');
                    }}
                />
            )}

            {showEditProdutoPopup && produtoParaEditar && (
                <EditarProduto
                    produto={produtoParaEditar}
                    onClose={() => setShowEditProdutoPopup(false)}
                    onSave={() => {
                        setImagensQuebradas({});
                        carregarProdutos(categoriaAtiva);
                        mostrarToast('Produto atualizado com sucesso!');
                    }}
                />
            )}

            {showConfirmExclusaoPopup && produtoParaExcluir && (
                <ConfirmarExclusao
                    produto={produtoParaExcluir}
                    onClose={() => setShowConfirmExclusaoPopup(false)}
                    onConfirm={handleExcluirProduto}
                />
            )}

            {toast && (
                <div className={`prod-toast ${toast.tipo}`}>
                    <span>{toast.texto}</span>
                    <button type="button" onClick={() => setToast(null)}>
                        ✕
                    </button>
                </div>
            )}
        </div>
    );
};

export default Produtos;