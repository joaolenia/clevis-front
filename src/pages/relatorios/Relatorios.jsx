import React, { useState } from 'react';
import './Relatorios.css';
import { useNavigate } from 'react-router-dom';
import { buscarVendasPorData } from '../../services/relatórios/getAllByDate';
import { buscarVendaPorId } from '../../services/relatórios/getAllById';
import PopUpItensVendidos from '../../components/relatórios/ProdutosVendidos';
import { buscarTodasVendas } from '../../services/relatórios/getalll';

const formatarMoeda = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

const formatarDataVenda = (venda) => {
    if (!venda.dataHora) return '—';

    const parsed = new Date(venda.dataHora);
    if (isNaN(parsed.getTime())) return String(venda.dataHora);

    return parsed.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const RelatorioPage = () => {
    const [vendas, setVendas] = useState([]);
    const [dataFiltro, setDataFiltro] = useState('');
    const [itensVisiveis, setItensVisiveis] = useState({});
    const [detalhesPorVenda, setDetalhesPorVenda] = useState({});
    const [produtosPopUp, setProdutosPopUp] = useState(false);
    const navigate = useNavigate();

    const handleFiltroData = async (e) => {
        const filtro = e.target.value;
        setDataFiltro(filtro);

        try {
            const vendasFiltradas = await buscarVendasPorData(filtro);
            setVendas(Array.isArray(vendasFiltradas) ? vendasFiltradas : []);
            setItensVisiveis({});
        } catch (error) {
            console.error('Erro ao buscar vendas:', error);
        }
    };

    const handlegetAll = async () => {
        setDataFiltro('');
        try {
            const vendasFiltradas = await buscarTodasVendas();
            setVendas(Array.isArray(vendasFiltradas) ? vendasFiltradas : []);
            setItensVisiveis({});
        } catch (error) {
            console.error('Erro ao buscar vendas:', error);
        }
    };

    const toggleItens = async (vendaId) => {
        const vaiAbrir = !itensVisiveis[vendaId];

        setItensVisiveis((prev) => ({
            ...prev,
            [vendaId]: vaiAbrir,
        }));

        if (vaiAbrir && !detalhesPorVenda[vendaId]) {
            try {
                const resposta = await buscarVendaPorId(vendaId);
                const objeto = Array.isArray(resposta) ? resposta[0] : resposta;
                setDetalhesPorVenda((prev) => ({
                    ...prev,
                    [vendaId]: objeto,
                }));
            } catch (error) {
                console.error('Erro ao buscar venda detalhada:', error);
            }
        }
    };

    const totalGeral = vendas.reduce(
        (acc, venda) => acc + (Number(venda.total) || 0),
        0
    );

    return (
        <div className="produtos-container-rel">
            <button className="back-button" onClick={() => navigate(-1)}>
                ← Voltar
            </button>
            <div className="products-title-rel">Relatório de Vendas</div>

            <div className="categories-container-rel">
                <div className="categories-title-rel">Filtro de Vendas</div>
                <input
                    type="date"
                    value={dataFiltro}
                    onChange={handleFiltroData}
                    className="data-filtro-input"
                />
                <button
                    className="produtos-button-rel"
                    onClick={() => setProdutosPopUp(true)}
                >
                    Produtos
                </button>
                <button
                    className="produtos-button-rel"
                    onClick={handlegetAll}
                >
                    Tudo
                </button>
            </div>

            {produtosPopUp && (
                <PopUpItensVendidos fecharPopUp={() => setProdutosPopUp(false)} />
            )}

            <div className="products-container-rel">
                {vendas.length === 0 ? (
                    <p className="empty-rel-message">
                        Selecione uma data ou clique em "Tudo" para listar as vendas.
                    </p>
                ) : (
                    <ul className="products-list-rel">
                        {vendas.map((venda) => {
                            const detalhes = detalhesPorVenda[venda.id];
                            return (
                                <li key={venda.id} className="product-card-rel">
                                    <div className="product-info-rel">
                                        <div className="product-main-col">
                                            <p className="product-name-rel">
                                                Comanda: {venda.nomeComanda || 'Não informada'}
                                            </p>
                                            <span className="product-date-rel">
                                                Data: {formatarDataVenda(venda)}
                                            </span>
                                        </div>

                                        <p className="product-price-rel">
                                            Total: {formatarMoeda(venda.total)}
                                        </p>
                                        <p className="product-discount-rel">
                                            Desconto: {formatarMoeda(venda.desconto)}
                                        </p>
                                        <p className="product-payment-rel">
                                            Pagamento: {venda.formaPagamento || 'Não informado'}
                                        </p>
                                        <button
                                            className="extras-button-rel"
                                            onClick={() => toggleItens(venda.id)}
                                        >
                                            {itensVisiveis[venda.id] ? 'Ocultar Itens' : 'Ver Itens'}
                                        </button>
                                    </div>

                                    {itensVisiveis[venda.id] && detalhes && (
                                        <div className="product-items-list">
                                            <h3>Itens Vendidos:</h3>
                                            {detalhes.itensVendidos &&
                                                detalhes.itensVendidos.map((item) => (
                                                    <div key={item.id} className="category-item-rel">
                                                        <div className="category-item-row">
                                                            <span>{item.nome}</span>
                                                            <span>{item.quantidade}x</span>
                                                            <span className="item-price-highlight">
                                                                {formatarMoeda(item.preco)}
                                                            </span>
                                                        </div>
                                                        {item.observacao && (
                                                            <p>Observação: {item.observacao}</p>
                                                        )}
                                                    </div>
                                                ))}

                                            {(detalhes.observacaoVenda || detalhes.observacaoComanda) && (
                                                <div className="obs">
                                                    {detalhes.observacaoVenda && (
                                                        <p>Observação da Venda: {detalhes.observacaoVenda}</p>
                                                    )}
                                                    {detalhes.observacaoComanda && (
                                                        <p>Observação da Comanda: {detalhes.observacaoComanda}</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            <div className="total-label-container">
                <div className="total-label-rel">
                    Total: {formatarMoeda(totalGeral)}
                </div>
            </div>
        </div>
    );
};

export default RelatorioPage;