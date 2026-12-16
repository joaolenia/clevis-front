import React from 'react';

const formatarMoeda = (valor) =>
  (Number(valor) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const ResumoFinanceiro = ({
  vendas,
  formaPagamentoFiltro,
  onSelecionarFormaPagamento,
}) => {
  const totalFaturamento = vendas.reduce(
    (acc, venda) => acc + (Number(venda.total) || 0),
    0
  );
  const totalDescontos = vendas.reduce(
    (acc, venda) => acc + (Number(venda.desconto) || 0),
    0
  );
  const quantidadeVendas = vendas.length;
  const ticketMedio =
    quantidadeVendas > 0 ? totalFaturamento / quantidadeVendas : 0;
  const vendasComDesconto = vendas.filter(
    (v) => (Number(v.desconto) || 0) > 0
  ).length;

  // Agrupamento por forma de pagamento
  const mapaPagamentos = vendas.reduce((acc, venda) => {
    const metodo = venda.formaPagamento || 'Não informado';
    if (!acc[metodo]) {
      acc[metodo] = { metodo, total: 0, quantidade: 0 };
    }
    acc[metodo].total += Number(venda.total) || 0;
    acc[metodo].quantidade += 1;
    return acc;
  }, {});

  const resumoPagamentos = Object.values(mapaPagamentos).sort(
    (a, b) => b.total - a.total
  );

  return (
    <section className="rel-dashboard-section">
      <div className="rel-kpi-grid">
        <div className="rel-kpi-card kpi-green">
          <span className="rel-kpi-label">Faturamento Líquido</span>
          <strong className="rel-kpi-value">
            {formatarMoeda(totalFaturamento)}
          </strong>
          <span className="rel-kpi-sub">Soma das vendas filtradas</span>
        </div>

        <div className="rel-kpi-card kpi-amber">
          <span className="rel-kpi-label">Vendas Realizadas</span>
          <strong className="rel-kpi-value">{quantidadeVendas}</strong>
          <span className="rel-kpi-sub">
            {quantidadeVendas === 1 ? 'comanda fechada' : 'comandas fechadas'}
          </span>
        </div>

        <div className="rel-kpi-card kpi-blue">
          <span className="rel-kpi-label">Ticket Médio</span>
          <strong className="rel-kpi-value">{formatarMoeda(ticketMedio)}</strong>
          <span className="rel-kpi-sub">Média por venda</span>
        </div>

        <div className="rel-kpi-card kpi-red">
          <span className="rel-kpi-label">Total em Descontos</span>
          <strong className="rel-kpi-value">
            {formatarMoeda(totalDescontos)}
          </strong>
          <span className="rel-kpi-sub">
            {vendasComDesconto}{' '}
            {vendasComDesconto === 1
              ? 'venda com desconto'
              : 'vendas com desconto'}
          </span>
        </div>
      </div>

      {resumoPagamentos.length > 0 && (
        <div className="rel-payments-panel">
          <div className="rel-panel-header">
            <h3>Distribuição por Forma de Pagamento</h3>
            {formaPagamentoFiltro !== 'Todas' && (
              <button
                type="button"
                className="rel-clear-pill"
                onClick={() => onSelecionarFormaPagamento('Todas')}
              >
                Limpar filtro ({formaPagamentoFiltro}) ✕
              </button>
            )}
          </div>

          <div className="rel-payments-bars">
            {resumoPagamentos.map((item) => {
              const percentual =
                totalFaturamento > 0
                  ? (item.total / totalFaturamento) * 100
                  : 0;
              const ativo = formaPagamentoFiltro === item.metodo;

              return (
                <button
                  type="button"
                  key={item.metodo}
                  className={`rel-payment-bar-item ${ativo ? 'active' : ''}`}
                  onClick={() =>
                    onSelecionarFormaPagamento(ativo ? 'Todas' : item.metodo)
                  }
                  title="Clique para filtrar por esta forma de pagamento"
                >
                  <div className="rel-payment-bar-top">
                    <span className="rel-payment-name">
                      {item.metodo}{' '}
                      <small>({item.quantidade}x)</small>
                    </span>
                    <span className="rel-payment-amount">
                      {formatarMoeda(item.total)}{' '}
                      <small>{percentual.toFixed(1)}%</small>
                    </span>
                  </div>
                  <div className="rel-progress-track">
                    <div
                      className="rel-progress-fill"
                      style={{ width: `${Math.min(percentual, 100)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default ResumoFinanceiro;