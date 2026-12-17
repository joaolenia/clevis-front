import React, { useState, useEffect, useMemo, useCallback } from 'react';
import './Relatorios.css';
import { useNavigate } from 'react-router-dom';
import { buscarVendasPorData } from '../../services/relatórios/getAllByDate';
import { buscarVendaPorId } from '../../services/relatórios/getAllById';
import { buscarTodasVendas } from '../../services/relatórios/getalll';
import PopUpItensVendidos from '../../components/relatórios/ProdutosVendidos';
import ResumoFinanceiro from '../../components/relatórios/ResumoFinanceiro';
import VendaCardRelatorio from '../../components/relatórios/VendaCardRelatorio';

const formatarDataLocalISO = (date) => {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};

const formatarDataBR = (isoDate) => {
  if (!isoDate) return '';
  const [ano, mes, dia] = isoDate.split('-');
  return `${dia}/${mes}/${ano}`;
};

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

const formatarMoeda = (valor) =>
  (Number(valor) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const RelatorioPage = () => {
  const navigate = useNavigate();

  const [vendas, setVendas] = useState([]);
  const [dataFiltro, setDataFiltro] = useState(() =>
    formatarDataLocalISO(new Date())
  );
  const [modoFiltro, setModoFiltro] = useState('hoje'); // 'hoje' | 'ontem' | 'data' | 'tudo'
  const [buscaTexto, setBuscaTexto] = useState('');
  const [formaPagamentoFiltro, setFormaPagamentoFiltro] = useState('Todas');
  const [ordenacao, setOrdenacao] = useState('recentes'); // 'recentes' | 'maior_valor' | 'menor_valor' | 'maior_desconto'
  const [apenasComDesconto, setApenasComDesconto] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [itensVisiveis, setItensVisiveis] = useState({});
  const [detalhesPorVenda, setDetalhesPorVenda] = useState({});
  const [carregandoDetalhes, setCarregandoDetalhes] = useState({});
  const [produtosPopUp, setProdutosPopUp] = useState(false);

  const carregarPorData = useCallback(async (dataISO, modo = 'data') => {
    setCarregando(true);
    setErro('');
    setModoFiltro(modo);
    setDataFiltro(dataISO);
    setItensVisiveis({});
    try {
      const resultado = await buscarVendasPorData(dataISO);
      setVendas(Array.isArray(resultado) ? resultado : []);
    } catch (error) {
      console.error('Erro ao buscar vendas por data:', error);
      setErro('Não foi possível carregar as vendas para esta data.');
      setVendas([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  const carregarTodas = useCallback(async () => {
    setCarregando(true);
    setErro('');
    setModoFiltro('tudo');
    setDataFiltro('');
    setItensVisiveis({});
    try {
      const resultado = await buscarTodasVendas();
      setVendas(Array.isArray(resultado) ? resultado : []);
    } catch (error) {
      console.error('Erro ao buscar todas as vendas:', error);
      setErro('Não foi possível carregar o histórico completo de vendas.');
      setVendas([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  // Carrega automaticamente as vendas de hoje ao abrir a tela
  useEffect(() => {
    const hoje = formatarDataLocalISO(new Date());
    carregarPorData(hoje, 'hoje');
  }, [carregarPorData]);

  // Atalho Esc para voltar (se o popup de produtos não estiver aberto)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !produtosPopUp) {
        navigate(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, produtosPopUp]);

  const handleSelecionarHoje = () => {
    carregarPorData(formatarDataLocalISO(new Date()), 'hoje');
  };

  const handleSelecionarOntem = () => {
    const ontem = new Date();
    ontem.setDate(ontem.getDate() - 1);
    carregarPorData(formatarDataLocalISO(ontem), 'ontem');
  };

  const handleFiltroDataChange = (e) => {
    const valor = e.target.value;
    if (!valor) return;
    carregarPorData(valor, 'data');
  };

  const handleAtualizar = () => {
    if (modoFiltro === 'tudo') {
      carregarTodas();
    } else if (dataFiltro) {
      carregarPorData(dataFiltro, modoFiltro);
    }
  };

  const toggleItens = async (vendaId) => {
    const vaiAbrir = !itensVisiveis[vendaId];
    setItensVisiveis((prev) => ({
      ...prev,
      [vendaId]: vaiAbrir,
    }));

    if (vaiAbrir && !detalhesPorVenda[vendaId]) {
      setCarregandoDetalhes((prev) => ({ ...prev, [vendaId]: true }));
      try {
        const resposta = await buscarVendaPorId(vendaId);
        const objeto = Array.isArray(resposta) ? resposta[0] : resposta;
        setDetalhesPorVenda((prev) => ({
          ...prev,
          [vendaId]: objeto,
        }));
      } catch (error) {
        console.error('Erro ao buscar venda detalhada:', error);
      } finally {
        setCarregandoDetalhes((prev) => ({ ...prev, [vendaId]: false }));
      }
    }
  };

  const formasPagamentoDisponiveis = useMemo(() => {
    const unicas = new Set(
      vendas.map((v) => v.formaPagamento || 'Não informado')
    );
    return ['Todas', ...Array.from(unicas)];
  }, [vendas]);

  const vendasFiltradas = useMemo(() => {
    const termo = buscaTexto.trim().toLowerCase();

    const lista = vendas.filter((venda) => {
      const matchTexto =
        !termo ||
        String(venda.nomeComanda || '')
          .toLowerCase()
          .includes(termo) ||
        String(venda.id || '').includes(termo) ||
        formatarDataHora(venda.dataHora).toLowerCase().includes(termo);

      const metodo = venda.formaPagamento || 'Não informado';
      const matchPagamento =
        formaPagamentoFiltro === 'Todas' || metodo === formaPagamentoFiltro;

      const matchDesconto =
        !apenasComDesconto || (Number(venda.desconto) || 0) > 0;

      return matchTexto && matchPagamento && matchDesconto;
    });

    return [...lista].sort((a, b) => {
      if (ordenacao === 'maior_valor') {
        return (Number(b.total) || 0) - (Number(a.total) || 0);
      }
      if (ordenacao === 'menor_valor') {
        return (Number(a.total) || 0) - (Number(b.total) || 0);
      }
      if (ordenacao === 'maior_desconto') {
        return (Number(b.desconto) || 0) - (Number(a.desconto) || 0);
      }
      return (Number(b.id) || 0) - (Number(a.id) || 0);
    });
  }, [vendas, buscaTexto, formaPagamentoFiltro, apenasComDesconto, ordenacao]);

  const exportarCSV = () => {
    if (vendasFiltradas.length === 0) return;

    const cabecalho = [
      'ID',
      'Data/Hora',
      'Comanda',
      'Forma de Pagamento',
      'Desconto (R$)',
      'Total (R$)',
    ];
    const linhas = vendasFiltradas.map((v) => [
      v.id,
      `"${formatarDataHora(v.dataHora)}"`,
      `"${String(v.nomeComanda || 'Não informada').replace(/"/g, '""')}"`,
      `"${String(v.formaPagamento || 'Não informado').replace(/"/g, '""')}"`,
      (Number(v.desconto) || 0).toFixed(2).replace('.', ','),
      (Number(v.total) || 0).toFixed(2).replace('.', ','),
    ]);

    const csvConteudo =
      '\uFEFF' + [cabecalho.join(';'), ...linhas.map((l) => l.join(';'))].join('\n');

    const blob = new Blob([csvConteudo], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-vendas-${dataFiltro || 'completo'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const imprimirResumoGeral = () => {
    const totalGeral = vendasFiltradas.reduce(
      (acc, v) => acc + (Number(v.total) || 0),
      0
    );
    const totalDescontos = vendasFiltradas.reduce(
      (acc, v) => acc + (Number(v.desconto) || 0),
      0
    );

    const porPagamento = vendasFiltradas.reduce((acc, v) => {
      const m = v.formaPagamento || 'Não informado';
      acc[m] = (acc[m] || 0) + (Number(v.total) || 0);
      return acc;
    }, {});

    const linhasPagamento = Object.entries(porPagamento)
      .map(([metodo, valor]) => `${metodo}: ${formatarMoeda(valor)}`)
      .join('\n');

    const periodoTexto =
      modoFiltro === 'tudo'
        ? 'Histórico Completo'
        : `Data: ${formatarDataBR(dataFiltro)}`;

    const conteudo = `=== RESUMO DE VENDAS ===\n${periodoTexto}\nEmitido em: ${new Date().toLocaleString('pt-BR')}\n------------------------\nVendas: ${vendasFiltradas.length}\nDescontos: ${formatarMoeda(totalDescontos)}\nTOTAL: ${formatarMoeda(totalGeral)}\n------------------------\nPOR PAGAMENTO:\n${linhasPagamento}\n========================`;

    const printWindow = window.open('', '', 'width=450,height=600');
    if (!printWindow) return;
    printWindow.document.write(
      `<pre style="font-size: 16px; font-family: monospace; margin: 16px;">${conteudo}</pre>`
    );
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const imprimirComprovanteVenda = (venda, detalhes) => {
    const itensTexto = (detalhes.itensVendidos || [])
      .map(
        (i) =>
          `${i.quantidade}x ${i.nome} - ${formatarMoeda(
            (Number(i.preco) || 0) * (Number(i.quantidade) || 1)
          )}${i.observacao ? `\n   Obs: ${i.observacao}` : ''}`
      )
      .join('\n');

    const conteudo = `=== COMPROVANTE #${venda.id} ===\nData: ${formatarDataHora(
      venda.dataHora
    )}\nComanda: ${
      venda.nomeComanda || 'Não informada'
    }\nPagamento: ${venda.formaPagamento || 'Não informado'}\n------------------------\n${itensTexto}\n------------------------\nDesconto: ${formatarMoeda(
      venda.desconto
    )}\nTOTAL: ${formatarMoeda(venda.total)}\n========================`;

    const printWindow = window.open('', '', 'width=450,height=600');
    if (!printWindow) return;
    printWindow.document.write(
      `<pre style="font-size: 16px; font-family: monospace; margin: 16px;">${conteudo}</pre>`
    );
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const subtituloPeriodo =
    modoFiltro === 'tudo'
      ? 'Exibindo todo o histórico de vendas'
      : `Exibindo vendas de ${formatarDataBR(dataFiltro)}`;

  return (
    <div className="rel-page">
      <header className="rel-header">
        <div className="rel-header-left">
          <button
            type="button"
            className="rel-back-btn"
            onClick={() => navigate(-1)}
          >
            ← Voltar
          </button>
          <div>
            <h1 className="rel-title">Relatório de Vendas</h1>
            <p className="rel-subtitle">{subtituloPeriodo}</p>
          </div>
        </div>

        <div className="rel-header-actions">
          <button
            type="button"
            className="rel-action-btn secondary"
            onClick={() => setProdutosPopUp(true)}
          >
            Produtos Vendidos
          </button>
          <button
            type="button"
            className="rel-action-btn secondary"
            onClick={exportarCSV}
            disabled={vendasFiltradas.length === 0}
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="rel-action-btn primary"
            onClick={imprimirResumoGeral}
            disabled={vendasFiltradas.length === 0}
          >
            Imprimir Resumo
          </button>
        </div>
      </header>

      <section className="rel-toolbar">
        <div className="rel-date-presets">
          <button
            type="button"
            className={`rel-preset-btn ${modoFiltro === 'hoje' ? 'active' : ''}`}
            onClick={handleSelecionarHoje}
          >
            Hoje
          </button>
          <button
            type="button"
            className={`rel-preset-btn ${modoFiltro === 'ontem' ? 'active' : ''}`}
            onClick={handleSelecionarOntem}
          >
            Ontem
          </button>
          <button
            type="button"
            className={`rel-preset-btn ${modoFiltro === 'tudo' ? 'active' : ''}`}
            onClick={carregarTodas}
          >
            Todas
          </button>
          <input
            type="date"
            value={dataFiltro}
            onChange={handleFiltroDataChange}
            className="rel-date-input"
            title="Filtrar por data específica"
          />
          <button
            type="button"
            className="rel-refresh-btn"
            onClick={handleAtualizar}
            title="Atualizar dados"
          >
            ↻
          </button>
        </div>

        <div className="rel-filters-group">
          <input
            type="text"
            placeholder="Buscar comanda, #ID ou data..."
            value={buscaTexto}
            onChange={(e) => setBuscaTexto(e.target.value)}
            className="rel-search-input"
          />

          <select
            value={formaPagamentoFiltro}
            onChange={(e) => setFormaPagamentoFiltro(e.target.value)}
            className="rel-select"
          >
            {formasPagamentoDisponiveis.map((forma) => (
              <option key={forma} value={forma}>
                {forma === 'Todas' ? 'Pagamento: Todos' : forma}
              </option>
            ))}
          </select>

          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
            className="rel-select"
          >
            <option value="recentes">Ordenar: Mais recentes</option>
            <option value="maior_valor">Ordenar: Maior valor</option>
            <option value="menor_valor">Ordenar: Menor valor</option>
            <option value="maior_desconto">Ordenar: Maior desconto</option>
          </select>

          <label className="rel-checkbox-label">
            <input
              type="checkbox"
              checked={apenasComDesconto}
              onChange={(e) => setApenasComDesconto(e.target.checked)}
            />
            Só com desconto
          </label>
        </div>
      </section>

      <ResumoFinanceiro
        vendas={vendasFiltradas}
        formaPagamentoFiltro={formaPagamentoFiltro}
        onSelecionarFormaPagamento={setFormaPagamentoFiltro}
      />

      <main className="rel-list-section">
        <div className="rel-list-header">
          <h2>Histórico de Comandas ({vendasFiltradas.length})</h2>
        </div>

        {erro && <div className="rel-error-banner">{erro}</div>}

        {carregando ? (
          <div className="rel-empty-state">Carregando vendas...</div>
        ) : vendasFiltradas.length === 0 ? (
          <div className="rel-empty-state">
            Nenhuma venda encontrada com os filtros atuais.
          </div>
        ) : (
          <ul className="rel-vendas-list">
            {vendasFiltradas.map((venda) => (
              <VendaCardRelatorio
                key={venda.id}
                venda={venda}
                aberto={Boolean(itensVisiveis[venda.id])}
                detalhes={detalhesPorVenda[venda.id]}
                carregandoDetalhes={Boolean(carregandoDetalhes[venda.id])}
                onToggleItens={toggleItens}
                onImprimirVenda={imprimirComprovanteVenda}
              />
            ))}
          </ul>
        )}
      </main>

      {produtosPopUp && (
        <PopUpItensVendidos fecharPopUp={() => setProdutosPopUp(false)} />
      )}
    </div>
  );
};

export default RelatorioPage;