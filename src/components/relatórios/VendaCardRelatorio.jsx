import React from 'react';

const formatarMoeda = (valor) =>
  (Number(valor) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const formatarDataHora = (dataHora) => {
  if (!dataHora) return '—';
  const parsed = new Date(dataHora);
  if (isNaN(parsed.getTime())) return String(dataHora);
  return parsed.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getClassePagamento = (forma = '') => {
  const f = forma.toLowerCase();
  if (f.includes('pix')) return 'badge-pix';
  if (f.includes('dinheiro')) return 'badge-dinheiro';
  if (f.includes('crédito') || f.includes('credito')) return 'badge-credito';
  if (f.includes('débito') || f.includes('debito')) return 'badge-debito';
  return 'badge-default';
};

const VendaCardRelatorio = ({
  venda,
  aberto,
  detalhes,
  carregandoDetalhes,
  onToggleItens,
  onImprimirVenda,
}) => {
  const desconto = Number(venda.desconto) || 0;
  const total = Number(venda.total) || 0;

  return (
    <li className={`rel-venda-card ${aberto ? 'expanded' : ''}`}>
      <div className="rel-venda-row">
        <div className="rel-venda-main">
          <div className="rel-venda-title-line">
            <span className="rel-venda-id">#{venda.id}</span>
            <strong className="rel-venda-comanda">
              {venda.nomeComanda || 'Comanda não informada'}
            </strong>
            <span
              className={`rel-payment-badge ${getClassePagamento(
                venda.formaPagamento
              )}`}
            >
              {venda.formaPagamento || 'Não informado'}
            </span>
          </div>

          <span className="rel-venda-date">
            Data: {formatarDataHora(venda.dataHora)}
          </span>
        </div>

        <div className="rel-venda-values">
          {desconto > 0 && (
            <span className="rel-discount-tag">
              Desconto: −{formatarMoeda(desconto)}
            </span>
          )}
          <span className="rel-venda-total">{formatarMoeda(total)}</span>

          <button
            type="button"
            className={`rel-details-btn ${aberto ? 'active' : ''}`}
            onClick={() => onToggleItens(venda.id)}
          >
            {aberto ? 'Ocultar Itens ▲' : 'Ver Itens ▼'}
          </button>
        </div>
      </div>

      {aberto && (
        <div className="rel-venda-details">
          {carregandoDetalhes ? (
            <div className="rel-details-loading">Carregando itens da venda...</div>
          ) : detalhes ? (
            <>
              <div className="rel-details-header">
                <h4>Itens Vendidos</h4>
                <button
                  type="button"
                  className="rel-print-venda-btn"
                  onClick={() => onImprimirVenda(venda, detalhes)}
                >
                  Imprimir Comprovante
                </button>
              </div>

              {detalhes.itensVendidos && detalhes.itensVendidos.length > 0 ? (
                <div className="rel-items-table-wrapper">
                  <table className="rel-items-table">
                    <thead>
                      <tr>
                        <th>Produto</th>
                        <th>Qtd</th>
                        <th>Preço Unit.</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalhes.itensVendidos.map((item) => {
                        const precoUnit = Number(item.preco) || 0;
                        const qtd = Number(item.quantidade) || 1;
                        return (
                          <tr key={item.id}>
                            <td>
                              <div className="rel-item-name">{item.nome}</div>
                              {item.observacao && (
                                <div className="rel-item-obs">
                                  Obs: {item.observacao}
                                </div>
                              )}
                            </td>
                            <td>{qtd}x</td>
                            <td>{formatarMoeda(precoUnit)}</td>
                            <td className="rel-item-subtotal">
                              {formatarMoeda(precoUnit * qtd)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rel-no-items">Nenhum item registrado nesta venda.</p>
              )}

              {(detalhes.observacaoVenda || detalhes.observacaoComanda) && (
                <div className="rel-obs-box">
                  {detalhes.observacaoVenda && (
                    <p>
                      <strong>Obs. da Venda:</strong> {detalhes.observacaoVenda}
                    </p>
                  )}
                  {detalhes.observacaoComanda && (
                    <p>
                      <strong>Obs. da Comanda:</strong>{' '}
                      {detalhes.observacaoComanda}
                    </p>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="rel-details-loading">
              Não foi possível carregar os detalhes desta venda.
            </div>
          )}
        </div>
      )}
    </li>
  );
};

export default VendaCardRelatorio;