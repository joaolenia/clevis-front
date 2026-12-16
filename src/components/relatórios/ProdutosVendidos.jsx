import React, { useState, useEffect, useMemo } from 'react';
import { buscarVenda } from '../../services/relatórios/getalll';
import './ProdutosVendidos.css';

const formatarMoeda = (valor) =>
  (Number(valor) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const PopUpItensVendidos = ({ fecharPopUp }) => {
  const [produtosVendidos, setProdutosVendidos] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const fetchProdutosVendidos = async () => {
      setCarregando(true);
      try {
        const produtos = await buscarVenda();
        setProdutosVendidos(Array.isArray(produtos) ? produtos : []);
      } catch (error) {
        console.error('Erro ao buscar produtos vendidos:', error);
        setProdutosVendidos([]);
      } finally {
        setCarregando(false);
      }
    };

    fetchProdutosVendidos();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') fecharPopUp();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fecharPopUp]);

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtosVendidos;
    return produtosVendidos.filter((produto) =>
      String(produto.nome || '').toLowerCase().includes(termo)
    );
  }, [produtosVendidos, busca]);

  const totalQuantidade = produtosFiltrados.reduce(
    (acc, item) => acc + (Number(item.quantidadeVendida) || 0),
    0
  );

  const totalValor = produtosFiltrados.reduce(
    (acc, item) => acc + (Number(item.totalVendido) || 0),
    0
  );

  return (
    <div className="pv-overlay" onClick={fecharPopUp}>
      <div className="pv-container" onClick={(e) => e.stopPropagation()}>
        <div className="pv-header">
          <div>
            <h3 className="pv-title">Itens Vendidos</h3>
            <span className="pv-subtitle">
              {produtosFiltrados.length}{' '}
              {produtosFiltrados.length === 1
                ? 'registro encontrado'
                : 'registros encontrados'}
            </span>
          </div>

          <button
            type="button"
            className="pv-close-btn"
            onClick={fecharPopUp}
            title="Fechar (Esc)"
          >
            ✕
          </button>
        </div>

        <div className="pv-search-bar">
          <input
            type="text"
            placeholder="Filtrar por nome do produto..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pv-search-input"
          />
        </div>

        <div className="pv-content">
          {carregando ? (
            <div className="pv-empty">Carregando itens vendidos...</div>
          ) : produtosFiltrados.length > 0 ? (
            <>
              <div className="pv-list-head">
                <span>Produto</span>
                <span className="pv-col-right">Qtd</span>
                <span className="pv-col-right">Total</span>
              </div>

              <ul className="pv-item-list">
                {produtosFiltrados.map((produto, index) => (
                  <li key={produto.id ?? index} className="pv-item">
                    <span className="pv-item-name">{produto.nome}</span>
                    <span className="pv-item-quantity">
                      {produto.quantidadeVendida}x
                    </span>
                    <span className="pv-item-price">
                      {formatarMoeda(produto.totalVendido)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="pv-empty">
              Nenhum produto vendido encontrado.
            </div>
          )}
        </div>

        <div className="pv-footer">
          <div className="pv-footer-stat">
            <span>Unidades:</span>
            <strong>{totalQuantidade}</strong>
          </div>
          <div className="pv-footer-stat">
            <span>Total Vendido:</span>
            <strong className="pv-footer-total">
              {formatarMoeda(totalValor)}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopUpItensVendidos;