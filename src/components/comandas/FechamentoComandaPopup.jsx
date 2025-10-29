import React, { useState } from 'react';
import './FechamentoComandaPopup.css';
import { criarVenda, adicionarItensVenda } from '../../services/sales/ConfirmVenda';

const formasPagamento = ['DINHEIRO','PIX','CARTÃO(Débito)', 'CARTÃO(Crédito)', 'VR','COMANDA DIVIDIDA'];

const FechamentoComandaPopup = ({ items, total, desconto, troco, pago, observacaoComanda, name, comandaId, onClose, onConfirm }) => {
    const IdComanda = comandaId;
    const [formaPagamento, setFormaPagamento] = useState('');
    const [observacao, setObservacao] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Estado para bloquear o botão

    const handleConfirm = () => {
        if (!formaPagamento) {
            setError('Selecione uma forma de pagamento.');
            return;
        }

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
                console.log('Venda criada com ID:', id);
                const itensVendidos = items.map(item => ({
                    nome: item.name,
                    quantidade: item.quantity,
                    preco: item.price,
                    observacao: item.observation || '',
                }));

                return adicionarItensVenda(id, IdComanda, itensVendidos); 
            })
            .then(() => {
                console.log('Itens adicionados à venda com sucesso');
                setIsLoading(false); 
                onConfirm();
            })
            .catch((error) => {
                console.error('Erro ao criar a venda ou adicionar os itens:', error);
                setError('Houve um erro ao tentar finalizar a comanda.');
                setIsLoading(false); 
            });
    };

    return (
        <div className="popup-overlay-fechamento">
            <div className="popup-content-fechamento">
                <button className="close-button-fechamento" onClick={onClose} disabled={isLoading}>
                    X
                </button>
                <h2>Finalizar Comanda</h2>

                {error && <p className="error-message">{error}</p>}

                <div className="input-group-fechamento">
                    <label htmlFor="formaPagamento">Forma de Pagamento:</label>
                    <select
                        id="formaPagamento"
                        value={formaPagamento}
                        onChange={(e) => setFormaPagamento(e.target.value)}
                        disabled={isLoading}
                    >
                        <option value="">Selecione uma forma de pagamento</option>
                        {formasPagamento.map((forma, index) => (
                            <option key={index} value={forma}>
                                {forma}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="input-group-fechamento">
                    <label htmlFor="observacao">Observação (opcional):</label>
                    <textarea
                        id="observacao"
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                        placeholder="Digite aqui"
                        disabled={isLoading}
                    />
                </div>

                <div className="popup-buttons-fechamento">
                    <button
                        className="confirm-button-fechamento"
                        onClick={handleConfirm}
                        disabled={isLoading} 
                    >
                        {isLoading ? 'Finalizando...' : 'Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FechamentoComandaPopup;
