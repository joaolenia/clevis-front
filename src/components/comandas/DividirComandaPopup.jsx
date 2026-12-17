import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import './DividirComandaPopup.css';
import { decrementQuantidade } from '../../services/sales/IncrementDecrementItem';

const FORMAS_PAGAMENTO = [
    'DINHEIRO',
    'PIX',
    'CARTÃO(Débito)',
    'CARTÃO(Crédito)',
    'VR',
];

const formatarMoeda = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

const DividirComandaPopup = ({ itens, onClose, onConfirm }) => {
    const [selecionados, setSelecionados] = useState([]);
    const [desconto, setDesconto] = useState('');
    const [valorPago, setValorPago] = useState('');
    const [formaPagamento, setFormaPagamento] = useState('DINHEIRO');
    const [isConfirming, setIsConfirming] = useState(false);
    const [erro, setErro] = useState('');

    const pagoInputRef = useRef(null);

    const somaComanda = useMemo(() => {
        if (!itens) return 0;
        return itens.reduce((acc, item) => {
            const preco = parseFloat(item.price) || 0;
            const qtd = parseInt(item.quantidadeDividida ?? item.quantity, 10) || 0;
            return acc + preco * qtd;
        }, 0);
    }, [itens]);

    useEffect(() => {
        const comQuantidade = (itens || []).filter(
            (item) => (item.quantidadeDividida ?? item.quantity) > 0
        );
        const inicial = comQuantidade.map((item) => ({ ...item, selectedQty: 0 }));
        setSelecionados(inicial);
    }, [itens]);

    const handleQtyChange = (id, value) => {
        setErro('');
        setSelecionados((prev) =>
            prev.map((item) => {
                if (item.id !== id) return item;
                const maxQty = item.quantidadeDividida ?? item.quantity;
                const parsed = value === '' ? 0 : parseInt(value, 10) || 0;
                return {
                    ...item,
                    selectedQty: Math.max(0, Math.min(maxQty, parsed)),
                };
            })
        );
    };

    const handleStepQty = (id, delta) => {
        setErro('');
        setSelecionados((prev) =>
            prev.map((item) => {
                if (item.id !== id) return item;
                const maxQty = item.quantidadeDividida ?? item.quantity;
                return {
                    ...item,
                    selectedQty: Math.max(0, Math.min(maxQty, item.selectedQty + delta)),
                };
            })
        );
    };

    const handleSelecionarTudoItem = (id) => {
        setErro('');
        setSelecionados((prev) =>
            prev.map((item) => {
                if (item.id !== id) return item;
                const maxQty = item.quantidadeDividida ?? item.quantity;
                return {
                    ...item,
                    selectedQty: item.selectedQty === maxQty ? 0 : maxQty,
                };
            })
        );
    };

    const handleSelecionarTodos = () => {
        setErro('');
        setSelecionados((prev) =>
            prev.map((item) => ({
                ...item,
                selectedQty: item.quantidadeDividida ?? item.quantity,
            }))
        );
    };

    const handleLimparSelecao = () => {
        setErro('');
        setSelecionados((prev) => prev.map((item) => ({ ...item, selectedQty: 0 })));
        setDesconto('');
        setValorPago('');
    };

    const subtotal = useMemo(
        () =>
            selecionados.reduce(
                (sum, item) => sum + item.selectedQty * (parseFloat(item.price) || 0),
                0
            ),
        [selecionados]
    );

    const total = Math.max(0, subtotal - (parseFloat(desconto) || 0));
    const troco = Math.max(0, (parseFloat(valorPago) || 0) - total);
    const restanteComanda = Math.max(0, somaComanda - subtotal);
    const totalUnidadesSelecionadas = selecionados.reduce(
        (acc, item) => acc + item.selectedQty,
        0
    );

    const handlePreencherExato = () => {
        if (total <= 0) return;
        setValorPago(total.toFixed(2));
    };

    const handleConfirm = useCallback(async () => {
        if (isConfirming) return;

        const itensPagos = selecionados.filter((i) => i.selectedQty > 0);
        if (itensPagos.length === 0) {
            setErro('Selecione pelo menos 1 item para dividir a comanda.');
            return;
        }

        setErro('');
        setIsConfirming(true);

        try {
            for (const item of itensPagos) {
                await decrementQuantidade(item.id, item.selectedQty);
            }

            const itensFormatados = itensPagos.map((i) =>
                i.selectedQty > 1 ? `${i.selectedQty}x ${i.name}` : i.name
            );

            const relatorioTexto = `(${itensFormatados.join(', ')}) pagos no ${formaPagamento} |`;

            if (typeof onConfirm === 'function') {
                await onConfirm({
                    itensSelecionados: itensPagos,
                    desconto,
                    valorPago,
                    troco,
                    formaPagamento,
                    total,
                    relatorioTexto,
                });
            }

            onClose();
        } catch (error) {
            console.error('Erro ao decrementar itens:', error);
            setErro('Erro ao dividir comanda. Tente novamente.');
        } finally {
            setIsConfirming(false);
        }
    }, [
        isConfirming,
        selecionados,
        formaPagamento,
        desconto,
        valorPago,
        troco,
        total,
        onConfirm,
        onClose,
    ]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isConfirming) return;

            const digitando = e.target?.tagName === 'INPUT';

            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            } else if (e.key === 'F4') {
                e.preventDefault();
                pagoInputRef.current?.focus();
                pagoInputRef.current?.select();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                handleConfirm();
            } else if (!digitando) {
                const idx = Number(e.key) - 1;
                if (idx >= 0 && idx < FORMAS_PAGAMENTO.length) {
                    e.preventDefault();
                    setFormaPagamento(FORMAS_PAGAMENTO[idx]);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isConfirming, handleConfirm, onClose]);

    return (
        <div
            className="dividir-popup-overlay"
            onClick={() => !isConfirming && onClose()}
        >
            <div
                className="dividir-popup-content"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Cabeçalho */}
                <div className="dividir-header">
                    <div>
                        <h2 className="DIVtitulo">Dividir Comanda</h2>
                        <span className="dividir-subtitle">
                            Clique nos itens ou use + / − para selecionar o que será pago agora
                        </span>
                    </div>

                    <div className="dividir-header-actions">
                        <button
                            type="button"
                            className="dividir-quick-btn"
                            onClick={handleSelecionarTodos}
                            disabled={selecionados.length === 0 || isConfirming}
                        >
                            Selecionar Tudo
                        </button>
                        <button
                            type="button"
                            className="dividir-quick-btn"
                            onClick={handleLimparSelecao}
                            disabled={totalUnidadesSelecionadas === 0 || isConfirming}
                        >
                            Limpar
                        </button>
                        <button
                            type="button"
                            className="dividir-close-btn"
                            onClick={onClose}
                            disabled={isConfirming}
                            title="Fechar (Esc)"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Lista de Itens */}
                <div className="dividir-itens-lista">
                    {selecionados.length === 0 ? (
                        <p className="nenhum-item">Nenhum item pendente na comanda.</p>
                    ) : (
                        selecionados.map((item) => {
                            const maxQty = item.quantidadeDividida ?? item.quantity;
                            const precoUnit = parseFloat(item.price) || 0;
                            const ativo = item.selectedQty > 0;

                            return (
                                <div
                                    key={item.id}
                                    className={`dividir-item ${ativo ? 'selected' : ''}`}
                                    onClick={() => handleStepQty(item.id, 1)}
                                >
                                    <div className="info">
                                        <div className="dividir-item-top">
                                            <span className="dividir-disp-badge">
                                                {maxQty}x disp.
                                            </span>
                                            <strong className="dividir-item-name">
                                                {item.name}
                                            </strong>
                                            <span className="dividir-unit-price">
                                                {formatarMoeda(precoUnit)} un.
                                            </span>
                                        </div>
                                        {item.observation && (
                                            <p className="Divobs">Obs: {item.observation}</p>
                                        )}
                                    </div>

                                    <div
                                        className="dividir-item-controls"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {ativo && (
                                            <span className="dividir-item-subtotal">
                                                {formatarMoeda(item.selectedQty * precoUnit)}
                                            </span>
                                        )}

                                        <button
                                            type="button"
                                            className="dividir-step-btn"
                                            onClick={() => handleStepQty(item.id, -1)}
                                            disabled={item.selectedQty <= 0 || isConfirming}
                                            title="Diminuir"
                                        >
                                            −
                                        </button>

                                        <input
                                            type="number"
                                            min="0"
                                            max={maxQty}
                                            value={item.selectedQty === 0 ? '' : item.selectedQty}
                                            placeholder="0"
                                            onChange={(e) =>
                                                handleQtyChange(item.id, e.target.value)
                                            }
                                            disabled={isConfirming}
                                        />

                                        <button
                                            type="button"
                                            className="dividir-step-btn"
                                            onClick={() => handleStepQty(item.id, 1)}
                                            disabled={item.selectedQty >= maxQty || isConfirming}
                                            title="Aumentar"
                                        >
                                            +
                                        </button>

                                        <button
                                            type="button"
                                            className={`dividir-all-btn ${
                                                item.selectedQty === maxQty ? 'active' : ''
                                            }`}
                                            onClick={() => handleSelecionarTudoItem(item.id)}
                                            disabled={isConfirming}
                                            title="Selecionar toda a quantidade deste item"
                                        >
                                            Tudo
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Rodapé */}
                <div className="dividir-rodape">
                    {erro && <div className="dividir-erro">{erro}</div>}

                    {/* Seleção rápida da forma de pagamento */}
                    <div className="dividir-payment-row">
                        <span className="dividir-section-label">
                            Forma de Pagamento <small>(1–5)</small>
                        </span>
                        <div className="dividir-payment-pills">
                            {FORMAS_PAGAMENTO.map((forma, idx) => (
                                <button
                                    key={forma}
                                    type="button"
                                    className={`dividir-pay-pill ${
                                        formaPagamento === forma ? 'active' : ''
                                    }`}
                                    onClick={() => setFormaPagamento(forma)}
                                    disabled={isConfirming}
                                >
                                    <kbd>{idx + 1}</kbd> {forma}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Resumo de valores e inputs */}
                    <div className="dividir-resumo">
                        <div className="dividir-field">
                            <label htmlFor="div-desconto">Desconto (R$)</label>
                            <input
                                id="div-desconto"
                                type="number"
                                min="0"
                                step="0.5"
                                placeholder="0,00"
                                value={desconto}
                                onChange={(e) => setDesconto(e.target.value)}
                                disabled={isConfirming}
                            />
                        </div>

                        <div className="dividir-field">
                            <div className="dividir-pago-label">
                                <label htmlFor="div-pago">Pago (F4)</label>
                                <button
                                    type="button"
                                    className="dividir-exato-btn"
                                    onClick={handlePreencherExato}
                                    disabled={total <= 0 || isConfirming}
                                >
                                    Exato
                                </button>
                            </div>
                            <input
                                id="div-pago"
                                ref={pagoInputRef}
                                type="number"
                                min="0"
                                step="0.5"
                                placeholder="0,00"
                                value={valorPago}
                                onChange={(e) => setValorPago(e.target.value)}
                                disabled={isConfirming}
                            />
                        </div>

                        <div className="dividir-stat">
                            <label>Total Comanda</label>
                            <span className="div-subtotal">
                                {formatarMoeda(somaComanda)}
                            </span>
                        </div>

                        <div className="dividir-stat">
                            <label>Restante</label>
                            <span className="div-restante">
                                {formatarMoeda(restanteComanda)}
                            </span>
                        </div>

                        <div className="dividir-stat">
                            <label>A Pagar ({totalUnidadesSelecionadas})</label>
                            <span className="div-total">{formatarMoeda(total)}</span>
                        </div>

                        <div className="dividir-stat">
                            <label>Troco</label>
                            <span className="div-troco">{formatarMoeda(troco)}</span>
                        </div>
                    </div>

                    <div className="dividir-botoes">
                        <button
                            type="button"
                            className="DIVbtn-cancelar"
                            onClick={onClose}
                            disabled={isConfirming}
                        >
                            Cancelar <kbd>Esc</kbd>
                        </button>
                        <button
                            type="button"
                            className="DIVbtn-confirmar"
                            onClick={handleConfirm}
                            disabled={isConfirming || totalUnidadesSelecionadas === 0}
                        >
                            {isConfirming ? 'Processando...' : 'Confirmar Divisão'}{' '}
                            <kbd>Enter</kbd>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DividirComandaPopup;