import React, { useState, useEffect } from 'react';
import './DividirComandaPopup.css';
import { decrementQuantidade } from '../../services/sales/IncrementDecrementItem';

const DividirComandaPopup = ({ itens, onClose, onConfirm }) => {
    const [selecionados, setSelecionados] = useState([]);
    const [desconto, setDesconto] = useState('');
    const [valorPago, setValorPago] = useState('');
    const [formaPagamento, setFormaPagamento] = useState('DINHEIRO');
    const [isConfirming, setIsConfirming] = useState(false);
    const [soma, setSoma] = useState(0);

    useEffect(() => {
        if (itens) {
            const soma1 = itens.reduce((acc, item) => {
                const preco = parseFloat(item.price) || 0;
                const qtd = parseInt(item.quantidadeDividida ?? item.quantity) || 0;
                return acc + preco * qtd;
            }, 0);
            setSoma(soma1);
        }
    }, [itens]);

    useEffect(() => {
        const comQuantidade = itens.filter(item => (item.quantidadeDividida ?? item.quantity) > 0);
        const inicial = comQuantidade.map(item => ({ ...item, selectedQty: 0 }));
        setSelecionados(inicial);
    }, [itens]);

    const handleQtyChange = (id, value) => {
        setSelecionados(prev =>
            prev.map(item =>
                item.id === id
                    ? {
                        ...item,
                        selectedQty: Math.max(0, Math.min(item.quantidadeDividida ?? item.quantity, Number(value)))
                    }
                    : item
            )
        );
    };

    const subtotal = selecionados.reduce(
        (sum, item) => sum + item.selectedQty * (parseFloat(item.price) || 0),
        0
    );
    const total = subtotal - (parseFloat(desconto) || 0);
    const troco = (parseFloat(valorPago) || 0) - total;

    const handleConfirm = async () => {
        if (isConfirming) return;
        setIsConfirming(true);

        try {
            const itensPagos = selecionados.filter(i => i.selectedQty > 0);
            for (const item of itensPagos) {
                await decrementQuantidade(item.id, item.selectedQty);
            }

            const itensFormatados = itensPagos.map(i => {
                const nomeFormatado = i.selectedQty > 1 ? `${i.selectedQty}x ${i.name}` : i.name;
                return nomeFormatado;
            });

            const relatorioTexto = `(${itensFormatados.join(', ')}) pagos no ${formaPagamento} |`;


            if (typeof onConfirm === 'function') {
                onConfirm({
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
            alert('Erro ao dividir comanda. Tente novamente.');
        } finally {
            setIsConfirming(false);
        }
    };

    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleConfirm();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => {
            window.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleConfirm]);

    return (
        <div className="dividir-popup-overlay">
            <div className="dividir-popup-content">
                <h2 className="DIVtitulo">Dividir Comanda</h2>

                <div className="dividir-itens-lista">
                    {selecionados.length === 0 ? (
                        <p className="nenhum-item">Nenhum item pendente na comanda.</p>
                    ) : (
                        selecionados.map((item) => (
                            <div key={item.id} className="dividir-item">
                                <div className="info">
                                    <strong>{item.name}</strong> ({item.quantidadeDividida ?? item.quantity}x) - R$ {parseFloat(item.price).toFixed(2)}
                                    {item.observation && <p className="Divobs">Obs: {item.observation}</p>}
                                </div>
                                <input
                                    type="number"
                                    min="0"
                                    max={item.quantidadeDividida ?? item.quantity}
                                    value={item.selectedQty === 0 ? '' : item.selectedQty}
                                    onChange={(e) => handleQtyChange(item.id, e.target.value)}
                                />
                            </div>
                        ))
                    )}
                </div>

                <div className="dividir-rodape">
                    <div className="dividir-resumo">
                        <div>
                            <label>Desconto:</label>
                            <input
                                type="number"
                                value={desconto}
                                onChange={(e) => setDesconto(e.target.value)}
                            />
                        </div>
                        <div>
                            <label>Pago:</label>
                            <input
                                type="number"
                                value={valorPago}
                                onChange={(e) => setValorPago(e.target.value)}
                            />
                        </div>
                        <div>
                            <label>Forma:</label>
                            <select value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)}>
                                <option value="DINHEIRO">Dinheiro</option>
                                <option value="PIX">Pix</option>
                                <option value="CARTÃO(débito)">CARTÃO(Débito)</option>
                                <option value="CARTÃO(Crédito)">CARTÃO(Crédito)</option>
                                <option value="VR">VR</option>

                            </select>
                        </div>
                        <div className="div-subtotal">
                            <label>Soma:</label> R$ {soma.toFixed(2)}
                        </div>
                        <div className="div-total">
                            <label>Total:</label> R$ {total.toFixed(2)}
                        </div>
                        <div className="div-troco">
                            <label>Troco:</label> R$ {troco > 0 ? troco.toFixed(2) : '0.00'}
                        </div>
                    </div>

                    <div className="dividir-botoes">
                        <button className="DIVbtn-cancelar" onClick={onClose}>Cancelar</button>
                        <button className="DIVbtn-confirmar" onClick={handleConfirm}>OK</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DividirComandaPopup;
