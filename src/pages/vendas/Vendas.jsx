import React, { useState, useEffect } from 'react';
import './Vendas.css';
import AdicionarItemPopup from '../../components/items/AdicionarItemPopup';
import CadastrarComanda from '../../components/comandas/CadastrarComanda';
import ItemDelete from '../../components/items/ItemDelete';
import { getComandas } from '../../services/sales/getAllComandas';
import { getItensComanda } from '../../services/sales/getItens';
import { incrementItem, decrementItem } from '../../services/sales/IncrementDecrementItem';
import { imprimirComanda } from '../../utils/ImprimirComanda';
import FechamentoComandaPopup from '../../components/comandas/FechamentoComandaPopup';
import { updateComandaObservation } from '../../services/sales/comandaService';
import { updateComandaName } from '../../services/sales/comandaService';
import { useNavigate } from 'react-router-dom';
import DividirComandaPopup from '../../components/comandas/DividirComandaPopup';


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
    const [selectedComanda, setSelectedComanda] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItem, setSelectedItem] = useState(null);
    const [showFechamentoPopup, setShowFechamentoPopup] = useState(false);
    const [editingComanda, setEditingComanda] = useState(null);
    const [comandaName, setComandaName] = useState('');
    const [observacao, setObservacao] = useState('');
    const [showDividirPopup, setShowDividirPopup] = useState(false);
    const [mensagemErro, setMensagemErro] = useState('');




    const fetchComandas = async () => {
        try {
            const data = await getComandas();
            setComandas(data);
        } catch (error) {
            console.error('Erro ao carregar as comandas:', error);
        }
    };
    useEffect(() => {
        fetchComandas();
    }, []);

    useEffect(() => {
        const handleDeleteKeyPress = (event) => {
            if (event.key === 'Delete' && selectedItem) {
                setShowDeletePopup(true);
            }
        };

        const handleInsertKeyPress = (event) => {
            if (event.key === 'Insert' && selectedComanda) {
                setShowPopup(true);
            }

        };

        const handleArrowtKeyPress = (event) => {
            if (event.key === 'F2') {
                setShowCadastrarComandaPopup(true);
            }
        };


        document.addEventListener('keydown', handleDeleteKeyPress);
        document.addEventListener('keydown', handleInsertKeyPress);
        document.addEventListener('keydown', handleArrowtKeyPress);


        return () => {
            document.removeEventListener('keydown', handleDeleteKeyPress);
            document.removeEventListener('keydown', handleInsertKeyPress);
            document.removeEventListener('keydown', handleArrowtKeyPress);
        };
    }, [selectedItem, selectedComanda]);

    const updateTotal = (itens = itensComanda) => {
        const newTotal = itens.reduce((sum, item) => sum + item.price * item.quantity, 0) - desconto;
        setTotal(newTotal > 0 ? newTotal : 0);
        const calculatedTroco = valorPago - (newTotal > 0 ? newTotal : 0);
        setTroco(calculatedTroco > 0 ? calculatedTroco : 0);
    };
    const handleIncrementItem = async (itemId) => {
        try {
            await incrementItem(itemId);
            if (selectedComanda) {
                const itens = await getItensComanda(selectedComanda);
                setItensComanda(itens);
                updateTotal(itens);
            }
        } catch (error) {
            console.error('Erro ao incrementar item:', error);
        }
    };

    const handleDecrementItem = async (itemId) => {
        try {
            await decrementItem(itemId);
            if (selectedComanda) {
                const itens = await getItensComanda(selectedComanda);
                setItensComanda(itens);
                updateTotal(itens);
            }
        } catch (error) {
            console.error('Erro ao decrementar item:', error);
        }
    };


    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const handleComandaClick = async (comandaId) => {
        try {
            const itens = await getItensComanda(comandaId);
            setItensComanda(itens);
            setSelectedComanda(comandaId);

            const comanda = comandas.find(c => c.id === comandaId);
            if (comanda) {
                setObservacao(comanda.observation || '');
                setComandaName(comanda.name);
            }

            updateTotal(itens);
        } catch (error) {
            console.error('Erro ao buscar itens da comanda:', error);
        }
    };

    const handleImprimirComanda = () => {
        if (selectedComanda) {
            imprimirComanda(
                itensComanda,
                total,
                valorPago,
                desconto,
                troco,
                observacao,
                comandaName
            );
        }
    };


    const handleUpdateComandaName = async (comandaId, newName) => {
        try {
            await updateComandaName(comandaId, newName);
            setComandas(comandas.map(c => c.id === comandaId ? { ...c, name: newName } : c));
            setEditingComanda(null);
            await fetchComandas();
        } catch (error) {
            console.error('Erro ao atualizar nome da comanda:', error);
        }
    };

    const updateObservationComanda = async (comandaId, observacao) => {
        try {
            await updateComandaObservation(comandaId, observacao);
            fetchComandas();
        } catch (error) {
            console.error('Erro ao atualizar observação da comanda:', error);
        }
    };

    const handleBack = () => {
        navigate(-1); 
    };

    return (
        <div className="vendas-container">
            <button className="back-button" onClick={handleBack}>Voltar</button>
            <div className="comandas-container">
                <h2 className="comandas-title">Comandas</h2>
                <ul className="comandas-list">
                    {comandas.map((comanda) => (
                        <li
                            key={comanda.id}
                            className={`comanda-item ${selectedComanda === comanda.id ? 'selected' : ''}`}
                            onClick={() => handleComandaClick(comanda.id)}
                        >
                            {editingComanda === comanda.id ? (
                                <input
                                    type="text"
                                    onChange={(e) => setComandaName(e.target.value)}
                                    onBlur={() => handleUpdateComandaName(comanda.id, comandaName || comanda.name)}
                                    autoFocus
                                />
                            ) : (
                                <span onDoubleClick={() => setEditingComanda(comanda.id)}>
                                    {comanda.name}
                                </span>
                            )}
                        </li>

                    ))}
                </ul>
                <button className="adicionar-comanda-button" onClick={() => setShowCadastrarComandaPopup(true)}>
                    Cadastrar Comanda
                </button>

            </div>

            <div className="itens-comanda-container">

                <div className="itens-comanda-header">

                    {selectedComanda && (
                        <div >
                            <label>Observação:</label>
                            <textarea
                                value={observacao}
                                onChange={(e) => setObservacao(e.target.value)}
                                onBlur={async () => {
                                    if (selectedComanda) {
                                        try {
                                            await updateObservationComanda(selectedComanda, observacao);
                                        } catch (error) {
                                            console.error('Erro ao atualizar observação da comanda:', error);
                                        }
                                    }
                                }}
                            />
                        </div>
                    )}

                    <h2 className="itens-comanda-title">Itens da Comanda</h2>
                    <button
                        className="adicionar-item-button"
                        onClick={() => setShowPopup(true)}
                        disabled={!selectedComanda}
                    >
                        Adicionar Item
                    </button>


                </div>
                <div className="itens-comanda-list">
                    {itensComanda.map((item) => (
                        <div
                            key={item.id}
                            className={`item-comanda ${selectedItem === item.id ? 'selected' : ''}`}
                            onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
                        >
                            <span>{item.name} ({item.quantity}) - R$ {item.price}</span>
                            {item.observation && <p>Observação: {item.observation}</p>}
                            <div>
                                <button onClick={() => handleIncrementItem(item.id)}>+</button>
                                <div className="menos">
                                    <button onClick={() => handleDecrementItem(item.id)}>-</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="total-container">
                    <div>
                        <label>Total:</label>
                        <span>R$ {total.toFixed(2)}</span>
                    </div>
                    <div>
                        <label>Desconto:</label>
                        <input
                            type="number"
                            value={desconto}
                            onChange={(e) => {
                                const value = e.target.value;
                                const numericValue = value === "" ? 0 : Number(value);
                                setDesconto(value);
                                const updatedTotal = itensComanda.reduce(
                                    (sum, item) => sum + item.price * item.quantity,
                                    0
                                ) - numericValue;
                                setTotal(updatedTotal > 0 ? updatedTotal : 0);
                                setTroco(valorPago - (updatedTotal > 0 ? updatedTotal : 0));
                            }}
                        />
                    </div>
                    <div>
                        <label>Pago:</label>
                        <input
                            type="number"
                            value={valorPago}
                            onChange={(e) => {
                                const value = e.target.value;
                                const numericValue = value === "" ? 0 : Number(value);
                                setValorPago(value);
                                const updatedTroco = numericValue - total;
                                setTroco(updatedTroco > 0 ? updatedTroco : 0);
                            }}
                        />
                    </div>
                    <div>
                        <label>Troco:</label>
                        <span>R$ {Math.max(0, troco).toFixed(2)}</span>
                    </div>
                    <button className="imprimir-comanda-button" onClick={handleImprimirComanda}>
                        Imprimir Comanda
                    </button>
                    <button
                        className="fechar-comanda-button"
                        onClick={() => {
                            if (!selectedComanda) {
                                setMensagemErro('Selecione uma comanda antes de fechar.');
                                return;
                            }

                            if (valorPago >= total) {
                                handleImprimirComanda();
                                setShowFechamentoPopup(true);
                            } else {
                                setMensagemErro('O valor pago precisa ser maior ou igual ao total para fechar a comanda.');
                            }
                        }}
                        disabled={!selectedComanda}
                    >
                        Fechar Comanda
                    </button>

                    <button
                        className="adicionar-item-button"
                        onClick={() => setShowDividirPopup(true)}
                        disabled={!selectedComanda}
                    >
                        Dividir Comanda
                    </button>

                </div>
            </div>

            {showPopup && (
                <AdicionarItemPopup
                    comandaId={selectedComanda}
                    comandaName={comandas.find(c => c.id === selectedComanda)?.name || ''}
                    onClose={async () => {
                        setShowPopup(false);
                        if (selectedComanda) {
                            try {
                                const itens = await getItensComanda(selectedComanda);
                                setItensComanda(itens);
                                updateTotal(itens);
                            } catch (error) {
                                console.error('Erro ao atualizar itens da comanda:', error);
                            }
                        }
                    }}
                    onSearch={handleSearch}
                />
            )}

            {mensagemErro && (
                <div className="mensagem-erro">
                    {mensagemErro}
                    <button onClick={() => setMensagemErro('')}>x</button>
                </div>
            )}


            {showDividirPopup && (
                <DividirComandaPopup
                    itens={itensComanda}
                    onClose={async () => {
                        setShowDividirPopup(false);
                        if (selectedComanda) {
                            try {
                                const itens = await getItensComanda(selectedComanda);
                                setItensComanda(itens);
                                updateTotal(itens);
                            } catch (error) {
                                console.error('Erro ao atualizar itens da comanda após divisão:', error);
                            }
                        }
                    }}
                    onConfirm={async (dados) => {
                        console.log('Dados da divisão:', dados);

                        if (selectedComanda && dados.relatorioTexto) {
                            try {
                                const novaObs = observacao
                                    ? `${observacao}\n${dados.relatorioTexto}`
                                    : dados.relatorioTexto;

                                await updateObservationComanda(selectedComanda, novaObs);
                                setObservacao(novaObs);
                            } catch (error) {
                                console.error('Erro ao atualizar observação com divisão:', error);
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
                        setShowCadastrarComandaPopup(false);
                    }}
                />
            )}

            {showDeletePopup && (
                <ItemDelete
                    id={selectedItem}
                    onClose={async () => {
                        setShowDeletePopup(false);
                        if (selectedComanda) {
                            try {
                                const itens = await getItensComanda(selectedComanda);
                                setItensComanda(itens);
                                updateTotal(itens);
                            } catch (error) {
                                console.error('Erro ao atualizar itens da comanda:', error);
                            }
                        }
                    }}
                    onConfirm={
                        async () => {
                            setShowDeletePopup(false);
                            if (selectedComanda) {
                                try {
                                    const itens = await getItensComanda(selectedComanda);
                                    setItensComanda(itens);
                                    updateTotal(itens);
                                } catch (error) {
                                    console.error('Erro ao atualizar itens da comanda:', error);
                                }
                            }
                        }
                    }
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
                        setItensComanda([]);
                        setObservacao('')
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
