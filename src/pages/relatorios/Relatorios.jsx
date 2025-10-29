import React, { useState } from 'react';
import './Relatorios.css';
import { useNavigate } from 'react-router-dom';
import { buscarVendasPorData } from '../../services/relatórios/getAllByDate';
import { buscarVendaPorId } from '../../services/relatórios/getAllById';
import PopUpItensVendidos from '../../components/relatórios/ProdutosVendidos';
import { buscarTodasVendas } from '../../services/relatórios/getalll';

const RelatorioPage = () => {
    const [vendas, setVendas] = useState([]);
    const [dataFiltro, setDataFiltro] = useState('');
    const [itensVisiveis, setItensVisiveis] = useState({});
    const [vendaDetalhada, setVendaDetalhada] = useState(null); 
    const [produtosPopUp, setProdutosPopUp] = useState(false); 
    const navigate = useNavigate();

    const handleFiltroData = async (e) => {
        const filtro = e.target.value;
        setDataFiltro(filtro);

        try {
            console.log('Buscando vendas por data:', filtro);
            const vendasFiltradas = await buscarVendasPorData(filtro);
            console.log('Vendas filtradas:', vendasFiltradas);
            setVendas(vendasFiltradas);
        } catch (error) {
            console.error('Erro ao buscar vendas:', error);
        }
    };


    const handlegetAll = async () => {
        setDataFiltro('');
        try {
            console.log('Buscando vendas ');
            const vendasFiltradas = await buscarTodasVendas();
            console.log('Vendas filtradas:', vendasFiltradas);
            setVendas(vendasFiltradas);
        } catch (error) {
            console.error('Erro ao buscar vendas:', error);
        }
    };

    const toggleItens = async (vendaId) => {
        console.log('Clique no botão "Ver Itens" para a venda ID:', vendaId);
        setItensVisiveis((prev) => {
            const updatedState = {
                ...prev,
                [vendaId]: !prev[vendaId],
            };
            console.log('Novo estado de itens visíveis:', updatedState);
            return updatedState;
        });

        if (!itensVisiveis[vendaId]) {
            try {
                console.log('Buscando detalhes da venda ID:', vendaId);
                const vendaDetalhada = await buscarVendaPorId(vendaId); 
                console.log('Detalhes da venda:', vendaDetalhada);

                const vendaDetalhadaObjeto = Array.isArray(vendaDetalhada) ? vendaDetalhada[0] : vendaDetalhada;
                setVendaDetalhada(vendaDetalhadaObjeto);
            } catch (error) {
                console.error('Erro ao buscar venda detalhada:', error);
            }
        }
    };

    const abrirPopUpProdutos = () => {
        setProdutosPopUp(true);
    };

    const fecharPopUpProdutos = () => {
        setProdutosPopUp(false);
    };

    const handleBack = () => {
        navigate(-1);
    };

    console.log('Vendas:', vendas);
    console.log('Venda Detalhada:', vendaDetalhada);

    return (
        <div className="produtos-container-rel">
            <button className="back-button" onClick={handleBack}>Voltar</button>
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
                    onClick={abrirPopUpProdutos}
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

            {produtosPopUp && <PopUpItensVendidos fecharPopUp={fecharPopUpProdutos} />}

            <div className="products-container-rel">
                <ul className="products-list-rel">
                    {vendas.map((venda) => (
                        <li key={venda.id} className="product-card-rel">
                            <div className="product-info-rel">
                                <p className="product-name-rel">Comanda: {venda.nomeComanda || 'Não informada'}</p>
                                <p className="product-price-rel">Total: R$ {venda.total}</p>
                                <p className="product-name-rel">Desconto: R$ {venda.desconto}</p>
                                <p className="product-payment-rel">Forma de Pagamento: {venda.formaPagamento}</p>
                                <button
                                    className="extras-button-rel"
                                    onClick={() => toggleItens(venda.id)}
                                >
                                    {itensVisiveis[venda.id] ? 'Ocultar Itens' : 'Ver Itens'}
                                </button>
                            </div>

                            {itensVisiveis[venda.id] && venda.id === vendaDetalhada?.id && (
                                <div className="product-items-list">
                                    <h3>Itens Vendidos:</h3>
                                    {vendaDetalhada.itensVendidos && vendaDetalhada.itensVendidos.map((item) => (
                                        <div key={item.id} className="category-item-rel">
                                            <span>{item.nome}</span>
                                            <span>{item.quantidade}x</span>
                                            <span>R$ {item.preco}</span>
                                            {item.observacao && <p>Observação: {item.observacao}</p>} 
                                        </div>
                                    ))}
                                    <div className="obs">
                                    {vendaDetalhada.observacaoVenda && <p>Observação da Venda: {vendaDetalhada.observacaoVenda}</p>}
                                    {vendaDetalhada.observacaoComanda && <p>Observação da Comanda: {vendaDetalhada.observacaoComanda}</p>}
                                    </div>
                                </div>
                            )}

                        </li>
                    ))}
                </ul>
            </div>

            <div className="total-label-container">
                <div className="total-label-rel">
                    Total: R$ {vendas.reduce((acc, venda) => acc + venda.total, 0)}
                </div>
            </div>
        </div>
    );
};

export default RelatorioPage;
