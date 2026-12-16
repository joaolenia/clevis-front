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
  const [ordenacao, setOrdenacao] = useState('maior_faturamento'); // 'maior_faturamento' | 'mais_vendidos' | 'menor_faturamento' | 'nome'
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const fetchProdutosVendidos = async () => {
      setCarregando(true);
      setErro('');
      try {
        const produtos = await buscarVenda();
        setProdutosVendidos(Array.isArray(produtos) ? produtos : []);
      } catch (error) {
        console.error('Erro ao buscar produtos vendidos:', error);
        setErro('Não foi possível carregar os produtos vendidos.');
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

  const produtosFiltradosEOrdenados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const filtrados = termo
      ? produtosVendidos.filter((produto) =>
          String(produto.nome || '').toLowerCase().includes(termo)
        )
      : produtosVendidos;

    return [...filtrados].sort((a, b) => {
      const totalA = Number(a.totalVendido) || 0;
      const totalB = Number(b.totalVendido) || 0;
      const qtdA = Number(a.quantidadeVendida) || 0;
      const qtdB = Number(b.quantidadeVendida) || 0;

      if (ordenacao === 'mais_vendidos') return qtdB - qtdA;
      if (ordenacao === 'menor_faturamento') return totalA - totalB;
      if (ordenacao === 'nome') {
        return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
      }
      return totalB - totalA; // maior_faturamento
    });
  }, [produtosVendidos, busca, ordenacao]);

  const totalQuantidade = useMemo(
    () =>
      produtosFiltradosEOrdenados.reduce(
        (acc, item) => acc + (Number(item.quantidadeVendida) || 0),
        0
      ),
    [produtosFiltradosEOrdenados]
  );

  const totalValor = useMemo(
    () =>
      produtosFiltradosEOrdenados.reduce(
        (acc, item) => acc + (Number(item.totalVendido) || 0),
        0
      ),
    [produtosFiltradosEOrdenados]
  );

  const precoMedioGeral = totalQuantidade > 0 ? totalValor / totalQuantidade : 0;

  const produtoCampeao = useMemo(() => {
    if (produtosFiltradosEOrdenados.length === 0) return null;
    return produtosFiltradosEOrdenados.reduce((melhor, atual) =>
      (Number(atual.totalVendido) || 0) > (Number(melhor.totalVendido) || 0)
        ? atual
        : melhor
    );
  }, [produtosFiltradosEOrdenados]);

  const exportarCSV = () => {
    if (produtosFiltradosEOrdenados.length === 0) return;

    const cabecalho = [
      'Posição',
      'Produto',
      'Quantidade Vendida',
      'Preço Médio (R$)',
      'Total Vendido (R$)',
      'Participação (%)',
    ];

    const linhas = produtosFiltradosEOrdenados.map((p, idx) => {
      const qtd = Number(p.quantidadeVendida) || 0;
      const total = Number(p.totalVendido) || 0;
      const media = qtd > 0 ? total / qtd : 0;
      const pct = totalValor > 0 ? (total / totalValor) * 100 : 0;

      return [
        idx + 1,
        `"${String(p.nome || '').replace(/"/g, '""')}"`,
        qtd,
        media.toFixed(2).replace('.', ','),
        total.toFixed(2).replace('.', ','),
        pct.toFixed(1).replace('.', ',') + '%',
      ];
    });

    const csv =
      '\uFEFF' + [cabecalho.join(';'), ...linhas.map((l) => l.join(';'))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ranking-produtos-vendidos.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const imprimirRanking = () => {
    if (produtosFiltradosEOrdenados.length === 0) return;

    const linhas = produtosFiltradosEOrdenados
      .map((p, idx) => {
        const qtd = Number(p.quantidadeVendida) || 0;
        const total = Number(p.totalVendido) || 0;
        return `${idx + 1}. ${p.nome}\n   ${qtd}x — ${formatarMoeda(total)}`;
      })
      .join('\n\n');

    const conteudo = `=== PRODUTOS VENDIDOS ===\nEmitido em: ${new Date().toLocaleString(
      'pt-BR'
    )}\n-------------------------\n${linhas}\n-------------------------\nUnidades: ${totalQuantidade}\nTOTAL: ${formatarMoeda(
      totalValor
    )}\n=========================`;

    const printWindow = window.open('', '', 'width=480,height=600');
    if (!printWindow) return;
    printWindow.document.write(
      `<pre style="font-size: 15px; font-family: monospace; margin: 16px;">${conteudo}</pre>`
    );
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const exibirRanking =
    ordenacao === 'maior_faturamento' || ordenacao === 'mais_vendidos';

  return (
    <div className="pv-overlay" onClick={fecharPopUp}>
      <div className="pv-container" onClick={(e) => e.stopPropagation()}>
        {/* Cabeçalho */}
        <div className="pv-header">
          <div>
            <h3 className="pv-title">Ranking de Produtos Vendidos</h3>
            <span className="pv-subtitle">
              {produtosFiltradosEOrdenados.length}{' '}
              {produtosFiltradosEOrdenados.length === 1
                ? 'produto listado'
                : 'produtos listados'}
            </span>
          </div>

          <div className="pv-header-actions">
            <button
              type="button"
              className="pv-action-btn"
              onClick={exportarCSV}
              disabled={produtosFiltradosEOrdenados.length === 0}
              title="Exportar para Excel (CSV)"
            >
              Exportar CSV
            </button>
            <button
              type="button"
              className="pv-action-btn primary"
              onClick={imprimirRanking}
              disabled={produtosFiltradosEOrdenados.length === 0}
              title="Imprimir lista"
            >
              Imprimir
            </button>
            <button
              type="button"
              className="pv-close-btn"
              onClick={fecharPopUp}
              title="Fechar (Esc)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Cards de KPIs */}
        <div className="pv-kpi-grid">
          <div className="pv-kpi-card green">
            <span className="pv-kpi-label">Faturamento</span>
            <strong className="pv-kpi-value">{formatarMoeda(totalValor)}</strong>
          </div>

          <div className="pv-kpi-card amber">
            <span className="pv-kpi-label">Unidades Vendidas</span>
            <strong className="pv-kpi-value">{totalQuantidade}</strong>
          </div>

          <div className="pv-kpi-card blue">
            <span className="pv-kpi-label">Preço Médio / Unid.</span>
            <strong className="pv-kpi-value">
              {formatarMoeda(precoMedioGeral)}
            </strong>
          </div>

          <div className="pv-kpi-card purple">
            <span className="pv-kpi-label">Campeão de Vendas</span>
            <strong
              className="pv-kpi-value pv-kpi-champion"
              title={produtoCampeao?.nome || '—'}
            >
              {produtoCampeao ? produtoCampeao.nome : '—'}
            </strong>
          </div>
        </div>

        {/* Barra de busca e ordenação */}
        <div className="pv-controls">
          <div className="pv-search-wrapper">
            <input
              type="text"
              placeholder="Buscar produto pelo nome..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pv-search-input"
            />
            {busca && (
              <button
                type="button"
                className="pv-clear-search"
                onClick={() => setBusca('')}
                title="Limpar busca"
              >
                ✕
              </button>
            )}
          </div>

          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
            className="pv-sort-select"
          >
            <option value="maior_faturamento">Ordenar: Maior faturamento</option>
            <option value="mais_vendidos">Ordenar: Mais vendidos (Qtd)</option>
            <option value="menor_faturamento">Ordenar: Menor faturamento</option>
            <option value="nome">Ordenar: Nome (A–Z)</option>
          </select>
        </div>

        {/* Lista de produtos */}
        <div className="pv-content">
          {erro && <div className="pv-error">{erro}</div>}

          {carregando ? (
            <div className="pv-empty">Carregando itens vendidos...</div>
          ) : produtosFiltradosEOrdenados.length > 0 ? (
            <>
              <div className="pv-list-head">
                <span className="pv-col-center">#</span>
                <span>Produto e Participação</span>
                <span className="pv-col-right">Preço Médio</span>
                <span className="pv-col-right">Qtd</span>
                <span className="pv-col-right">Total</span>
              </div>

              <ul className="pv-item-list">
                {produtosFiltradosEOrdenados.map((produto, index) => {
                  const qtd = Number(produto.quantidadeVendida) || 0;
                  const total = Number(produto.totalVendido) || 0;
                  const precoMedio = qtd > 0 ? total / qtd : 0;
                  const participacao =
                    totalValor > 0 ? (total / totalValor) * 100 : 0;

                  let rankClass = '';
                  if (exibirRanking && index === 0) rankClass = 'rank-gold';
                  else if (exibirRanking && index === 1) rankClass = 'rank-silver';
                  else if (exibirRanking && index === 2) rankClass = 'rank-bronze';

                  return (
                    <li key={produto.id ?? index} className="pv-item">
                      <span className={`pv-rank-badge ${rankClass}`}>
                        {index + 1}º
                      </span>

                      <div className="pv-item-main">
                        <div className="pv-item-name-row">
                          <span className="pv-item-name">{produto.nome}</span>
                          <span className="pv-item-share">
                            {participacao.toFixed(1)}%
                          </span>
                        </div>
                        <div className="pv-share-track">
                          <div
                            className="pv-share-fill"
                            style={{ width: `${Math.min(participacao, 100)}%` }}
                          />
                        </div>
                      </div>

                      <span className="pv-item-avg">
                        {formatarMoeda(precoMedio)}
                      </span>

                      <span className="pv-item-quantity">{qtd}x</span>

                      <span className="pv-item-price">
                        {formatarMoeda(total)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="pv-empty">
              Nenhum produto vendido encontrado para "{busca}".
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="pv-footer">
          <span className="pv-footer-hint">
            Pressione <kbd>Esc</kbd> para fechar
          </span>
          <div className="pv-footer-totals">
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
    </div>
  );
};

export default PopUpItensVendidos;