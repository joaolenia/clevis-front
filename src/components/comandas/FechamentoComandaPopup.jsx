import React, { useState, useEffect, useCallback } from 'react';
import './FechamentoComandaPopup.css';
import { criarVenda, adicionarItensVenda } from '../../services/sales/ConfirmVenda';

const formasPagamento = [
    'DINHEIRO',
    'PIX',
    'CARTÃO(Débito)',
    'CARTÃO(Crédito)',
    'VR',
    'COMANDA DIVIDIDA',
];

const formatarMoeda = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

const FechamentoComandaPopup = ({
    items,
    total,
    desconto,
    troco,
    pago,
    observacaoComanda,
    name,
    comandaId,
    onClose,
    onConfirm,
}) => {
    const [formaPagamento, setFormaPagamento] = useState('');
    const [observacao, setObservacao] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleConfirm = useCallback(() => {
        if (isLoading) return;

        if (!formaPagamento) {
            setError('Selecione uma forma de pagamento.');
            return;
        }

        setError('');
        setIsLoading(true);

        const vendaData = {
            formaPagamento,
            total: total === '' ? 0.0 : parseFloat(total),
            pago: pago === '' ? 0.0 : parseFloat(pago),
            troco: troco === '' ? 0.0 : parseFloat(troco),
            desconto: desconto === '' ? 0.0 : parseFloat(desconto),
            observacaoVenda: observacao,
            nomeComanda: name,
            observacaoComanda,
        };

        criarVenda(vendaData)
            .then((id) => {
                const itensVendidos = items.map((item) => ({
                    nome: item.name,
                    quantidade: item.quantity,
                    preco: item.price,
                    observacao: item.observation || '',
                }));

                return adicionarItensVenda(id, comandaId, itensVendidos);
            })
            .then(() => {
                setIsLoading(false);
                onConfirm();
            })
            .catch((err) => {
                console.error('Erro ao criar a venda ou adicionar os itens:', err);
                setError('Houve um erro ao tentar finalizar a comanda.');
                setIsLoading(false);
            });
    }, [
        isLoading,
        formaPagamento,
        total,
        pago,
        troco,
        desconto,
        observacao,
        name,
        observacaoComanda,
        items,
        comandaId,
        onConfirm,
    ]);

    // Atalhos: teclas 1-6 selecionam forma de pagamento, Enter confirma, Esc fecha
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isLoading) return;

            const digitandoObs = e.target?.tagName === 'TEXTAREA';

            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }

            if (!digitandoObs) {
                const idx = Number(e.key) - 1;
                if (idx >= 0 && idx < formasPagamento.length) {
                    e.preventDefault();
                    setFormaPagamento(formasPagamento[idx]);
                    setError('');
                } else if (e.key === 'Enter' && formaPagamento) {
                    e.preventDefault();
                    handleConfirm();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isLoading, formaPagamento, handleConfirm, onClose]);

    return (
        <div
            className="popup-overlay-fechamento"
            onClick={() => !isLoading && onClose()}
        >
            <div
                className="popup-content-fechamento"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="fech-header">
                    <div>
                        <h2 className="fech-title">Finalizar Comanda</h2>
                        {name && <span className="fech-comanda-badge">{name}</span>}
                    </div>
                    <button
                        type="button"
                        className="close-button-fechamento"
                        onClick={onClose}
                        disabled={isLoading}
                        title="Fechar (Esc)"
                    >
                        ✕
                    </button>
                </div>

                {/* Resumo de valores */}
                <div className="fech-summary-grid">
                    <div className="fech-summary-item">
                        <span>Total</span>
                        <strong className="fech-green">{formatarMoeda(total)}</strong>
                    </div>
                    <div className="fech-summary-item">
                        <span>Desconto</span>
                        <strong className="fech-red">
                            {formatarMoeda(desconto || 0)}
                        </strong>
                    </div>
                    <div className="fech-summary-item">
                        <span>Pago</span>
                        <strong>{formatarMoeda(pago || 0)}</strong>
                    </div>
                    <div className="fech-summary-item">
                        <span>Troco</span>
                        <strong className="fech-amber">
                            {formatarMoeda(Math.max(0, troco || 0))}
                        </strong>
                    </div>
                </div>

                {error && <p className="fech-error-message">{error}</p>}

                {/* Seleção rápida de forma de pagamento */}
                <div className="input-group-fechamento">
                    <label className="fech-label">
                        Forma de Pagamento <small>(ou pressione 1–6)</small>
                    </label>
                    <div className="fech-payment-grid">
                        {formasPagamento.map((forma, index) => (
                            <button
                                key={forma}
                                type="button"
                                className={`fech-payment-btn ${
                                    formaPagamento === forma ? 'active' : ''
                                }`}
                                onClick={() => {
                                    setFormaPagamento(forma);
                                    setError('');
                                }}
                                disabled={isLoading}
                            >
                                <kbd>{index + 1}</kbd>
                                <span>{forma}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="input-group-fechamento">
                    <label htmlFor="observacao-fechamento" className="fech-label">
                        Observação da Venda (opcional)
                    </label>
                    <textarea
                        id="observacao-fechamento"
                        className="fech-textarea"
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                        placeholder="Alguma observação sobre o fechamento..."
                        disabled={isLoading}
                    />
                </div>

                <div className="popup-buttons-fechamento">
                    <button
                        type="button"
                        className="fech-cancel-btn"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        Cancelar <kbd>Esc</kbd>
                    </button>
                    <button
                        type="button"
                        className="confirm-button-fechamento"
                        onClick={handleConfirm}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Finalizando...' : 'Confirmar Fechamento'}{' '}
                        <kbd>Enter</kbd>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FechamentoComandaPopup;