import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import './Vendas.css';
import AdicionarItemPopup from '../../components/items/AdicionarItemPopup';
import CadastrarComanda from '../../components/comandas/CadastrarComanda';
import ItemDelete from '../../components/items/ItemDelete';
import { getComandas } from '../../services/sales/getAllComandas';
import { getItensComanda } from '../../services/sales/getItens';
import { incrementItem, decrementItem } from '../../services/sales/IncrementDecrementItem';
import { imprimirComanda } from '../../utils/ImprimirComanda';
import FechamentoComandaPopup from '../../components/comandas/FechamentoComandaPopup';
import { updateComandaObservation, updateComandaName } from '../../services/sales/comandaService';
import { useNavigate } from 'react-router-dom';
import DividirComandaPopup from '../../components/comandas/DividirComandaPopup';

const formatarMoeda = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

const Vendas = () => {
    const navigate = useNavigate();

    const [comandas, setComandas] = useState([]);
    const [itensComanda, setItensComanda] = useState([]);
    const [total, setTotal] = useState(0);
    const [valorPago, setValorPago] = useState('');
    const [troco, setTroco] = useState(0);
    const [desconto, setDesconto] = useState('');

    const [showPopup, setShowPopup] = useState(false);
    const [showCadastrarComandaPopup, setShowCadastrarComandaPopup] = useState(false);
    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [showFechamentoPopup, setShowFechamentoPopup] = useState(false);
    const [showDividirPopup, setShowDividirPopup] = useState(false);

    const [selectedComanda, setSelectedComanda] = useState(null);
    const [buscaComanda, setBuscaComanda] = useState('');
    const [selectedItem, setSelectedItem] = useState(null);
    const [editingComanda, setEditingComanda] = useState(null);
    const [editingNameValue, setEditingNameValue] = useState('');
    const [comandaName, setComandaName] = useState('');
    const [observacao, setObservacao] = useState('');
    const [mensagemErro, setMensagemErro] = useState('');

    const buscaComandaRef = useRef(null);
    const pagoInputRef = useRef(null);

    const algumPopupAberto =
        showPopup ||
        showCadastrarComandaPopup ||
        showDeletePopup ||
        showFechamentoPopup ||
        showDividirPopup;

    const recalcularValores = useCallback((itens, descStr, pagoStr) => {
        const subtotal = itens.reduce(
            (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
            0
        );
        const descNum = descStr === '' ? 0 : Number(descStr) || 0;
        const pagoNum = pagoStr === '' ? 0 : Number(pagoStr) || 0;

        const novoTotal = Math.max(0, subtotal - descNum);
        const novoTroco = Math.max(0, pagoNum - novoTotal);

        setTotal(novoTotal);
        setTroco(novoTroco);
    }, []);

    const fetchComandas = useCallback(async () => {
        try {
            const data = await getComandas();
            setComandas(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Erro ao carregar as comandas:', error);
        }
    }, []);

    useEffect(() => {
        fetchComandas();
    }, [fetchComandas]);

    const recarregarItensComanda = useCallback(
        async (comandaId, descAtual = desconto, pagoAtual = valorPago) => {
            if (!comandaId) return;
            try {
                const itens = await getItensComanda(comandaId);
                const lista = Array.isArray(itens) ? itens : [];
                setItensComanda(lista);
                recalcularValores(lista, descAtual, pagoAtual);
            } catch (error) {
                console.error('Erro ao atualizar itens da comanda:', error);
            }
        },
        [desconto, valorPago, recalcularValores]
    );

    const handleComandaClick = useCallback(
        async (comandaId) => {
            try {
                const itens = await getItensComanda(comandaId);
                const lista = Array.isArray(itens) ? itens : [];
                setItensComanda(lista);
                setSelectedComanda(comandaId);
                setSelectedItem(null);
                setDesconto('');
                setValorPago('');
                setMensagemErro('');

                const comanda = comandas.find((c) => c.id === comandaId);
                if (comanda) {
                    setObservacao(comanda.observation || '');
                    setComandaName(comanda.name);
                }

                recalcularValores(lista, '', '');
            } catch (error) {
                console.error('Erro ao buscar itens da comanda:', error);
            }
        },
        [comandas, recalcularValores]
    );

    const handleIncrementItem = async (itemId) => {
        try {
            await incrementItem(itemId);
            await recarregarItensComanda(selectedComanda);
        } catch (error) {
            console.error('Erro ao incrementar item:', error);
        }
    };

    const handleDecrementItem = async (itemId) => {
        try {
            await decrementItem(itemId);
            await recarregarItensComanda(selectedComanda);
        } catch (error) {
            console.error('Erro ao decrementar item:', error);
        }
    };

    const handleImprimirComanda = useCallback(() => {
        if (!selectedComanda) return;
        imprimirComanda(
            itensComanda,
            total,
            valorPago,
            desconto,
            troco,
            observacao,
            comandaName
        );
    }, [selectedComanda, itensComanda, total, valorPago, desconto, troco, observacao, comandaName]);

    const handleAbrirFechamento = useCallback(() => {
        if (!selectedComanda) {
            setMensagemErro('Selecione uma comanda antes de fechar.');
            return;
        }

        const pagoNum = valorPago === '' ? 0 : Number(valorPago) || 0;
        if (pagoNum >= total) {
            handleImprimirComanda();
            setShowFechamentoPopup(true);
        } else {
            setMensagemErro(
                'O valor pago precisa ser maior ou igual ao total para fechar a comanda.'
            );
            pagoInputRef.current?.focus();
        }
    }, [selectedComanda, valorPago, total, handleImprimirComanda]);

    const handlePreencherValorExato = () => {
        if (!selectedComanda) return;
        const valorStr = total.toFixed(2);
        setValorPago(valorStr);
        recalcularValores(itensComanda, desconto, valorStr);
    };

    const handleUpdateComandaName = async (comandaId, newName) => {
        const nomeLimpo = (newName || '').trim();
        if (!nomeLimpo) {
            setEditingComanda(null);
            return;
        }
        try {
            await updateComandaName(comandaId, nomeLimpo);
            setComandas((prev) =>
                prev.map((c) => (c.id === comandaId ? { ...c, name: nomeLimpo } : c))
            );
            if (selectedComanda === comandaId) {
                setComandaName(nomeLimpo);
            }
            setEditingComanda(null);
            await fetchComandas();
        } catch (error) {
            console.error('Erro ao atualizar nome da comanda:', error);
        }
    };

    const updateObservationComanda = async (comandaId, novaObs) => {
        try {
            await updateComandaObservation(comandaId, novaObs);
            setComandas((prev) =>
                prev.map((c) => (c.id === comandaId ? { ...c, observation: novaObs } : c))
            );
        } catch (error) {
            console.error('Erro ao atualizar observação da comanda:', error);
        }
    };

    // Atalhos de teclado globais da tela de Vendas
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (algumPopupAberto) return;

            const tag = e.target?.tagName;
            const digitando = tag === 'INPUT' || tag === 'TEXTAREA';

            if (e.ctrlKey && e.key.toLowerCase() === 'f') {
                e.preventDefault();
                buscaComandaRef.current?.focus();
                return;
            }

            if (e.key === 'F2') {
                e.preventDefault();
                setShowCadastrarComandaPopup(true);
            } else if (e.key === 'Insert' && selectedComanda) {
                e.preventDefault();
                setShowPopup(true);
            } else if (e.key === 'Delete' && selectedItem && !digitando) {
                e.preventDefault();
                setShowDeletePopup(true);
            } else if (e.key === 'F4' && selectedComanda) {
                e.preventDefault();
                pagoInputRef.current?.focus();
                pagoInputRef.current?.select();
            } else if (e.key === 'F6' && selectedComanda) {
                e.preventDefault();
                handleImprimirComanda();
            } else if (e.key === 'F8' && selectedComanda) {
                e.preventDefault();
                setShowDividirPopup(true);
            } else if (e.key === 'F9' && selectedComanda) {
                e.preventDefault();
                handleAbrirFechamento();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        algumPopupAberto,
        selectedComanda,
        selectedItem,
        handleImprimirComanda,
        handleAbrirFechamento,
    ]);

    const comandasFiltradas = useMemo(() => {
        const termo = buscaComanda.trim().toLowerCase();
        if (!termo) return comandas;
        return comandas.filter((c) =>
            String(c.name || '').toLowerCase().includes(termo)
        );
    }, [comandas, buscaComanda]);

    return (
        <div className="vendas-container">
            {/* COLUNA ESQUERDA: COMANDAS */}
            <aside className="comandas-container">
                <div className="comandas-top-bar">
                    <button
                        type="button"
                        className="vendas-back-button"
                        onClick={() => navigate(-1)}
                    >
                        ← Voltar
                    </button>
                    <span className="comandas-count-badge">
                        {comandas.length} {comandas.length === 1 ? 'aberta' : 'abertas'}
                    </span>
                </div>

                <h2 className="comandas-title">Comandas</h2>

                <div className="comandas-search-wrapper">
                    <input
                        ref={buscaComandaRef}
                        type="text"
                        placeholder="Buscar comanda... (Ctrl+F)"
                        value={buscaComanda}
                        onChange={(e) => setBuscaComanda(e.target.value)}
                        className="comandas-search-input"
                    />
                    {buscaComanda && (
                        <button
                            type="button"
                            className="comandas-clear-search"
                            onClick={() => setBuscaComanda('')}
                            title="Limpar busca"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <ul className="comandas-list">
                    {comandasFiltradas.length === 0 ? (
                        <li className="comandas-empty">Nenhuma comanda encontrada</li>
                    ) : (
                        comandasFiltradas.map((comanda) => (
                            <li
                                key={comanda.id}
                                className={`comanda-item ${
                                    selectedComanda === comanda.id ? 'selected' : ''
                                }`}
                                onClick={() => handleComandaClick(comanda.id)}
                            >
                                {editingComanda === comanda.id ? (
                                    <input
                                        type="text"
                                        value={editingNameValue}
                                        onChange={(e) => setEditingNameValue(e.target.value)}
                                        onBlur={() =>
                                            handleUpdateComandaName(comanda.id, editingNameValue)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleUpdateComandaName(
                                                    comanda.id,
                                                    editingNameValue
                                                );
                                            } else if (e.key === 'Escape') {
                                                setEditingComanda(null);
                                            }
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        autoFocus
                                    />
                                ) : (
                                    <span
                                        className="comanda-item-name"
                                        onDoubleClick={(e) => {
                                            e.stopPropagation();
                                            setEditingComanda(comanda.id);
                                            setEditingNameValue(comanda.name || '');
                                        }}
                                        title="Duplo clique para renomear"
                                    >
                                        {comanda.name}
                                    </span>
                                )}
                            </li>
                        ))
                    )}
                </ul>

                <button
                    type="button"
                    className="adicionar-comanda-button"
                    onClick={() => setShowCadastrarComandaPopup(true)}
                >
                    + Cadastrar Comanda <kbd>F2</kbd>
                </button>
            </aside>

            {/* COLUNA DIREITA: ITENS E FECHAMENTO */}
            <main className="itens-comanda-container">
                {/* Barra de atalhos rápida */}
                <div className="vendas-shortcuts-bar">
                    <span><kbd>F2</kbd> Nova Comanda</span>
                    <span><kbd>Insert</kbd> Add Item</span>
                    <span><kbd>Del</kbd> Excluir Item</span>
                    <span><kbd>F4</kbd> Pago</span>
                    <span><kbd>F6</kbd> Imprimir</span>
                    <span><kbd>F8</kbd> Dividir</span>
                    <span><kbd>F9</kbd> Fechar</span>
                </div>

                {/* Cabeçalho: Observação + Título + Adicionar Item */}
                <div className="itens-comanda-header">
                    <div className="obs-wrapper">
                        {selectedComanda ? (
                            <>
                                <label htmlFor="comanda-obs">Observação da Comanda</label>
                                <textarea
                                    id="comanda-obs"
                                    placeholder="Anotações da mesa ou cliente..."
                                    value={observacao}
                                    onChange={(e) => setObservacao(e.target.value)}
                                    onBlur={() => {
                                        if (selectedComanda) {
                                            updateObservationComanda(selectedComanda, observacao);
                                        }
                                    }}
                                />
                            </>
                        ) : (
                            <div className="obs-placeholder">
                                Selecione uma comanda à esquerda para começar.
                            </div>
                        )}
                    </div>

                    <div className="itens-title-group">
                        <h2 className="itens-comanda-title">Itens da Comanda</h2>
                        {selectedComanda && (
                            <span className="active-comanda-pill">{comandaName}</span>
                        )}
                    </div>

                    <button
                        type="button"
                        className="adicionar-item-button"
                        onClick={() => setShowPopup(true)}
                        disabled={!selectedComanda}
                    >
                        + Adicionar Item <kbd>Ins</kbd>
                    </button>
                </div>

                {/* Lista de Itens */}
                <div className="itens-comanda-list">
                    {!selectedComanda ? (
                        <div className="itens-empty-state">
                            Nenhuma comanda selecionada.
                        </div>
                    ) : itensComanda.length === 0 ? (
                        <div className="itens-empty-state">
                            Esta comanda ainda não tem itens. Pressione <kbd>Insert</kbd> ou clique em <strong>Adicionar Item</strong>.
                        </div>
                    ) : (
                        itensComanda.map((item) => {
                            const precoUnit = Number(item.price) || 0;
                            const qtd = Number(item.quantity) || 0;
                            const isSelected = selectedItem === item.id;

                            return (
                                <div
                                    key={item.id}
                                    className={`item-comanda ${isSelected ? 'selected' : ''}`}
                                    onClick={() =>
                                        setSelectedItem(isSelected ? null : item.id)
                                    }
                                    title="Clique para selecionar (Delete para remover)"
                                >
                                    <div className="item-comanda-info">
                                        <div className="item-comanda-top">
                                            <span className="item-qty-pill">{qtd}x</span>
                                            <span className="item-name-text">{item.name}</span>
                                        </div>
                                        {item.observation && (
                                            <p className="item-obs-text">
                                                Obs: {item.observation}
                                            </p>
                                        )}
                                    </div>

                                    <div className="item-comanda-right">
                                        <div className="item-prices">
                                            <span className="item-unit-price">
                                                {formatarMoeda(precoUnit)} un.
                                            </span>
                                            <span className="item-subtotal-price">
                                                {formatarMoeda(precoUnit * qtd)}
                                            </span>
                                        </div>

                                        <div className="item-qty-actions">
                                            <button
                                                type="button"
                                                className="qty-btn plus"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleIncrementItem(item.id);
                                                }}
                                                title="Adicionar 1"
                                            >
                                                +
                                            </button>
                                            <button
                                                type="button"
                                                className="qty-btn minus"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDecrementItem(item.id);
                                                }}
                                                title="Remover 1"
                                            >
                                                −
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Rodapé: Totais + Inputs + Botões de Ação */}
                <div className="total-container">
                    <div className="total-values-group">
                        <div className="total-field">
                            <label className="label-total">Total</label>
                            <span className="value-total">{formatarMoeda(total)}</span>
                        </div>

                        <div className="total-field">
                            <label htmlFor="desconto-input">Desconto (R$)</label>
                            <input
                                id="desconto-input"
                                type="number"
                                min="0"
                                step="0.5"
                                placeholder="0,00"
                                value={desconto}
                                disabled={!selectedComanda}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setDesconto(value);
                                    recalcularValores(itensComanda, value, valorPago);
                                }}
                            />
                        </div>

                        <div className="total-field">
                            <div className="pago-label-row">
                                <label htmlFor="pago-input">Pago (R$)</label>
                                <button
                                    type="button"
                                    className="exato-btn"
                                    onClick={handlePreencherValorExato}
                                    disabled={!selectedComanda || total <= 0}
                                    title="Preencher com o valor exato do total"
                                >
                                    Exato
                                </button>
                            </div>
                            <input
                                id="pago-input"
                                ref={pagoInputRef}
                                type="number"
                                min="0"
                                step="0.5"
                                placeholder="0,00"
                                value={valorPago}
                                disabled={!selectedComanda}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setValorPago(value);
                                    recalcularValores(itensComanda, desconto, value);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAbrirFechamento();
                                    }
                                }}
                            />
                        </div>

                        <div className="total-field">
                            <label>Troco</label>
                            <span className="value-troco">
                                {formatarMoeda(Math.max(0, troco))}
                            </span>
                        </div>
                    </div>

                    <div className="total-actions-group">
                        <button
                            type="button"
                            className="action-btn imprimir-comanda-button"
                            onClick={handleImprimirComanda}
                            disabled={!selectedComanda}
                            title="Imprimir Comanda (F6)"
                        >
                            Imprimir <kbd>F6</kbd>
                        </button>

                        <button
                            type="button"
                            className="action-btn dividir-comanda-button"
                            onClick={() => setShowDividirPopup(true)}
                            disabled={!selectedComanda}
                            title="Dividir Comanda (F8)"
                        >
                            Dividir <kbd>F8</kbd>
                        </button>

                        <button
                            type="button"
                            className="action-btn fechar-comanda-button"
                            onClick={handleAbrirFechamento}
                            disabled={!selectedComanda}
                            title="Fechar Comanda (F9)"
                        >
                            Fechar Comanda <kbd>F9</kbd>
                        </button>
                    </div>
                </div>
            </main>

            {/* POPUPS */}
            {showPopup && (
                <AdicionarItemPopup
                    comandaId={selectedComanda}
                    comandaName={
                        comandas.find((c) => c.id === selectedComanda)?.name || ''
                    }
                    onClose={async () => {
                        setShowPopup(false);
                        await recarregarItensComanda(selectedComanda);
                    }}
                />
            )}

            {mensagemErro && (
                <div className="mensagem-erro">
                    <span>{mensagemErro}</span>
                    <button type="button" onClick={() => setMensagemErro('')}>
                        ✕
                    </button>
                </div>
            )}

            {showDividirPopup && (
                <DividirComandaPopup
                    itens={itensComanda}
                    onClose={async () => {
                        setShowDividirPopup(false);
                        await recarregarItensComanda(selectedComanda);
                    }}
                    onConfirm={async (dados) => {
                        if (selectedComanda && dados.relatorioTexto) {
                            try {
                                const novaObs = observacao
                                    ? `${observacao}\n${dados.relatorioTexto}`
                                    : dados.relatorioTexto;

                                await updateObservationComanda(selectedComanda, novaObs);
                                setObservacao(novaObs);
                            } catch (error) {
                                console.error(
                                    'Erro ao atualizar observação com divisão:',
                                    error
                                );
                            }
                        }
                    }}
                />
            )}

            {showCadastrarComandaPopup && (
                <CadastrarComanda
                    onClose={async () => {
                        await fetchComandas();
                        setShowCadastrarComandaPopup(false);
                    }}
                    onSave={async (id, name) => {
                        await fetchComandas();
                        setSelectedComanda(id);
                        setComandaName(name);
                        setItensComanda([]);
                        setObservacao('');
                        setDesconto('');
                        setValorPago('');
                        setTroco(0);
                        setTotal(0);
                        setShowCadastrarComandaPopup(false);
                    }}
                />
            )}

            {showDeletePopup && (
                <ItemDelete
                    id={selectedItem}
                    onClose={async () => {
                        setShowDeletePopup(false);
                        await recarregarItensComanda(selectedComanda);
                    }}
                    onConfirm={async () => {
                        setShowDeletePopup(false);
                        setSelectedItem(null);
                        await recarregarItensComanda(selectedComanda);
                    }}
                />
            )}

            {showFechamentoPopup && (
                <FechamentoComandaPopup
                    items={itensComanda}
                    total={total}
                    desconto={desconto}
                    troco={troco}
                    pago={valorPago}
                    observacaoComanda={observacao}
                    name={comandaName}
                    comandaId={selectedComanda}
                    onClose={() => setShowFechamentoPopup(false)}
                    onConfirm={async () => {
                        await fetchComandas();
                        setSelectedComanda(null);
                        setSelectedItem(null);
                        setComandaName('');
                        setItensComanda([]);
                        setObservacao('');
                        setDesconto('');
                        setValorPago('');
                        setTroco(0);
                        setTotal(0);
                        setShowFechamentoPopup(false);
                    }}
                />
            )}
        </div>
    );
};

export default Vendas;