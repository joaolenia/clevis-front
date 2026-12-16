import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./ConfirmarPedidoPopup.css";
import { createItem } from "../../services/sales/createItem";
import { getSaboresByCategoryName } from "../../services/sales/getAllSabores";
import { getAdicionaisByCategoryName } from "../../services/sales/getAllAdicionais";

const ConfirmarPedidoPopup = ({
  pedido,
  comandaName,
  comandaId,
  onConfirm = () => {},
  onClose = () => {},
}) => {
  const navigate = useNavigate();
  const confirmButtonRef = useRef(null);

  const [updatedPedido, setUpdatedPedido] = useState(pedido);
  const [clientName, setClientName] = useState(comandaName || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saboresVisiveis, setSaboresVisiveis] = useState({});
  const [saboresPorCategoria, setSaboresPorCategoria] = useState({});
  const [adicionaisVisiveis, setAdicionaisVisiveis] = useState({});
  const [adicionaisDisponiveis, setAdicionaisDisponiveis] = useState({});
  const [quantidadesGramas, setQuantidadesGramas] = useState({});
  const [mensagemErro, setMensagemErro] = useState("");

  useEffect(() => {
    confirmButtonRef.current?.focus();
  }, []);

  const handlePriceChange = (index, value) => {
    const cleaned = String(value).replace(",", ".").trim();
    const parsed = parseFloat(cleaned);
    setUpdatedPedido((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, price: isNaN(parsed) ? 0 : parsed } : item
      )
    );
  };

  const handleGramasChange = (index, gramas) => {
    const novoPedido = [...updatedPedido];
    const item = { ...novoPedido[index] };

    if (gramas === "") {
      setQuantidadesGramas((prev) => ({ ...prev, [index]: "" }));
      item.price = 0;
      item.quantity = 1;
      novoPedido[index] = item;
      setUpdatedPedido(novoPedido);
      return;
    }

    const precoPorKg = parseFloat(item.pricePerKg ?? item.price);
    const gramasNumber = parseFloat(gramas);

    if (!isNaN(gramasNumber) && precoPorKg > 0) {
      const precoCalculado = (gramasNumber / 1000) * precoPorKg;
      item.pricePerKg = precoPorKg;
      item.price = parseFloat(precoCalculado.toFixed(2));
      item.quantity = 1;
      novoPedido[index] = item;
      setUpdatedPedido(novoPedido);
      setQuantidadesGramas((prev) => ({ ...prev, [index]: gramasNumber }));
    }
  };

  const toggleSabores = async (index) => {
    const item = updatedPedido[index];
    if (!saboresPorCategoria[item.category]) {
      try {
        const sabores = await getSaboresByCategoryName(item.category);
        setSaboresPorCategoria((prev) => ({
          ...prev,
          [item.category]: sabores.map((s) => s.name),
        }));
      } catch (error) {
        console.error("Erro ao buscar sabores:", error);
      }
    }
    setAdicionaisVisiveis((prev) => ({ ...prev, [index]: false }));
    setSaboresVisiveis((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleAdicionais = async (index) => {
    const item = updatedPedido[index];
    if (!adicionaisDisponiveis[index]) {
      try {
        const adicionais = await getAdicionaisByCategoryName(item.category);
        setAdicionaisDisponiveis((prev) => ({
          ...prev,
          [index]: adicionais,
        }));
      } catch (error) {
        console.error("Erro ao buscar adicionais:", error);
      }
    }
    setSaboresVisiveis((prev) => ({ ...prev, [index]: false }));
    setAdicionaisVisiveis((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleSelecionarSabor = (index, sabor) => {
    setUpdatedPedido((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          const obs = item.observation || "";
          const itens = obs.split(", ").filter(Boolean);
          const existe = itens.includes(sabor);
          const atualizados = existe
            ? itens.filter((i) => i !== sabor)
            : [...itens, sabor];
          return { ...item, observation: atualizados.join(", ") };
        }
        return item;
      })
    );
  };

  const handleSelecionarAdicional = (index, adicional) => {
    setUpdatedPedido((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          const obs = item.observation || "";
          const itens = obs.split(", ").filter(Boolean);
          const label = `Adicional: ${adicional.name}`;
          const existe = itens.includes(label);
          const adicionalPrice = parseFloat(adicional.price);
          const novoPrecoBase = parseFloat(item.price);
          const novoPreco = existe
            ? novoPrecoBase - adicionalPrice
            : novoPrecoBase + adicionalPrice;
          const atualizados = existe
            ? itens.filter((i) => i !== label)
            : [...itens, label];

          return {
            ...item,
            observation: atualizados.join(", "),
            price: parseFloat(novoPreco.toFixed(2)),
          };
        }
        return item;
      })
    );
  };

  const imprimirPedido = useCallback(
    (listaPedido) => {
      const larguraMaxima = 22;
      const quebrarLinha = (texto, maxLargura) => {
        let linhas = [];
        let restante = texto;
        while (restante.length > maxLargura) {
          let quebra = restante.lastIndexOf(" ", maxLargura);
          if (quebra === -1) quebra = maxLargura;
          linhas.push(restante.slice(0, quebra).trim());
          restante = restante.slice(quebra).trim();
        }
        if (restante.length > 0) linhas.push(restante);
        return linhas;
      };

      const gerarLinha = (nome, quantidade, observacao) => {
        const nomeQuebrado = quebrarLinha(nome, larguraMaxima);
        const formatarObservacao = (obs) =>
          quebrarLinha(obs, larguraMaxima).join("\n");
        return `${nomeQuebrado.join("\n")}\n  Quantidade: ${quantidade}\n${
          observacao ? `Obs:\n${formatarObservacao(observacao)}` : ""
        }`;
      };

      const pedidoFormatado = listaPedido
        .map((item) => gerarLinha(item.name, item.quantity, item.observation || ""))
        .join("\n\n");

      const dataHoraFormatada = new Date().toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      });

      const conteudoImpressao = `****** PEDIDO ******\n${dataHoraFormatada}\nCliente: ${
        clientName || "Não informado"
      }\n\n${pedidoFormatado}\n\n********************`;

      const printWindow = window.open("", "", "width=500,height=400");
      if (!printWindow) return;
      printWindow.document.write(
        `<pre style="font-size: 20px; margin: 0; padding: 0;">${conteudoImpressao}</pre>`
      );
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    },
    [clientName]
  );

  const handleConfirmarPedido = useCallback(async () => {
    if (isSubmitting) return;

    const sorveteInvalido = updatedPedido.some((item, index) => {
      return (
        item.category === "Sorvetes por (Kg)" &&
        (!quantidadesGramas[index] || quantidadesGramas[index] <= 0)
      );
    });

    if (sorveteInvalido) {
      setMensagemErro(
        "Preencha a quantidade em gramas para todos os sorvetes antes de confirmar o pedido."
      );
      return;
    }

    setMensagemErro("");
    setIsSubmitting(true);
    try {
      for (const item of updatedPedido) {
        await createItem(
          item.name,
          item.price,
          item.quantity,
          comandaId,
          item.observation
        );
      }
      onConfirm(updatedPedido);
      navigate("/vendas");
    } catch (error) {
      console.error("Erro ao confirmar pedido:", error);
      setMensagemErro("Erro ao salvar o pedido. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting, updatedPedido, quantidadesGramas, comandaId, onConfirm, navigate]);

  const handleFecharParaVendas = useCallback(() => {
    onClose();
    navigate("/vendas");
  }, [onClose, navigate]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      const isEditingField =
        tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable;

      if (e.key === "Enter" && !isSubmitting && !isEditingField) {
        e.preventDefault();
        handleConfirmarPedido();
      } else if (e.key === "Insert") {
        e.preventDefault();
        imprimirPedido(updatedPedido);
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleFecharParaVendas();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isSubmitting,
    handleConfirmarPedido,
    imprimirPedido,
    updatedPedido,
    handleFecharParaVendas,
  ]);

  const totalPedido = updatedPedido.reduce(
    (acc, item) => acc + (parseFloat(item.price) || 0) * (item.quantity || 1),
    0
  );

  return (
    <div className="revisa-confirmar-pedido-popup-overlay">
      <div className="revisa-confirmar-pedido-popup">
        <div className="revisa-top-bar">
          <div className="revisa-title-group">
            <h2 className="revisa-title">Confirmar Pedido</h2>
            {comandaName && (
              <span className="revisa-comanda-badge">{comandaName}</span>
            )}
          </div>

          <div className="revisa-shortcuts-hint">
            <span><kbd>Enter</kbd> Confirmar</span>
            <span><kbd>Insert</kbd> Imprimir</span>
            <span><kbd>Esc</kbd> Voltar para Vendas</span>
          </div>

          <button
            className="revisa-popup-close-button"
            onClick={handleFecharParaVendas}
            title="Fechar e voltar para Vendas (Esc)"
          >
            ✕
          </button>
        </div>

        <div className="revisa-popup-content">
          <div className="revisa-client-section">
            <label htmlFor="client-name-input" className="revisa-label">
              Nome do cliente (para impressão)
            </label>
            <input
              id="client-name-input"
              type="text"
              placeholder="Nome do cliente (opcional)"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="revisa-client-name-input"
            />
          </div>

          <div className="revisa-pedido-info">
            {updatedPedido.map((item, index) => {
              const isSorveteKg = item.category === "Sorvetes por (Kg)";
              return (
                <div key={index} className="revisa-pedido-item">
                  <div className="revisa-item-header">
                    <div className="revisa-produto-info">
                      <span className="revisa-produto-nome">{item.name}</span>
                      <div className="revisa-produto-actions">
                        <button
                          type="button"
                          className={`revisa-chip-button ${
                            saboresVisiveis[index] ? "active" : ""
                          }`}
                          onClick={() => toggleSabores(index)}
                        >
                          Sabores ▾
                        </button>
                        <button
                          type="button"
                          className={`revisa-chip-button ${
                            adicionaisVisiveis[index] ? "active" : ""
                          }`}
                          onClick={() => toggleAdicionais(index)}
                        >
                          + Adicionais
                        </button>
                      </div>
                    </div>

                    <div className="revisa-price-group">
                      <span className="revisa-qty-badge">{item.quantity}x</span>
                      <span className="revisa-currency">R$</span>
                      <span
                        className={`revisa-editable-price ${
                          !isSorveteKg ? "editable" : ""
                        }`}
                        contentEditable={!isSorveteKg}
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          handlePriceChange(index, e.target.innerText)
                        }
                        title={
                          isSorveteKg
                            ? "Calculado automaticamente pelas gramas"
                            : "Clique para editar o preço"
                        }
                      >
                        {Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="revisa-item-inputs">
                    {isSorveteKg && (
                      <input
                        type="number"
                        placeholder="Quantidade em gramas (ex: 350)"
                        value={quantidadesGramas[index] || ""}
                        onChange={(e) =>
                          handleGramasChange(index, e.target.value)
                        }
                        className="revisa-gramas-input"
                        min={1}
                      />
                    )}

                    <input
                      type="text"
                      placeholder="Observação (opcional)"
                      value={item.observation || ""}
                      onChange={(e) =>
                        setUpdatedPedido((prev) =>
                          prev.map((it, idx) =>
                            idx === index
                              ? { ...it, observation: e.target.value }
                              : it
                          )
                        )
                      }
                      className="revisa-observation-input"
                    />
                  </div>

                  {saboresVisiveis[index] && (
                    <div className="revisa-dropdown-panel">
                      <span className="revisa-dropdown-title">
                        Selecione os sabores:
                      </span>
                      <div className="revisa-options-grid">
                        {saboresPorCategoria[item.category]?.length > 0 ? (
                          saboresPorCategoria[item.category].map((sabor) => (
                            <button
                              type="button"
                              key={sabor}
                              className={`revisa-option-pill ${
                                item.observation?.split(", ").includes(sabor)
                                  ? "revisa-selecionado"
                                  : ""
                              }`}
                              onClick={() =>
                                handleSelecionarSabor(index, sabor)
                              }
                            >
                              {sabor}
                            </button>
                          ))
                        ) : (
                          <span className="revisa-empty-option">
                            Nenhum sabor cadastrado para esta categoria.
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {adicionaisVisiveis[index] && (
                    <div className="revisa-dropdown-panel">
                      <span className="revisa-dropdown-title">
                        Selecione os adicionais:
                      </span>
                      <div className="revisa-options-grid">
                        {adicionaisDisponiveis[index]?.length > 0 ? (
                          adicionaisDisponiveis[index].map((adicional) => (
                            <button
                              type="button"
                              key={adicional.name}
                              className={`revisa-option-pill ${
                                item.observation
                                  ?.split(", ")
                                  .includes(`Adicional: ${adicional.name}`)
                                  ? "revisa-selecionado"
                                  : ""
                              }`}
                              onClick={() =>
                                handleSelecionarAdicional(index, adicional)
                              }
                            >
                              {adicional.name} (+R$ {Number(adicional.price).toFixed(2)})
                            </button>
                          ))
                        ) : (
                          <span className="revisa-empty-option">
                            Nenhum adicional cadastrado para esta categoria.
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="revisa-footer">
          <div className="revisa-total-summary">
            <span className="revisa-total-label">Total do Pedido</span>
            <span className="revisa-total-value">
              {totalPedido.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </span>
          </div>

          <div className="revisa-popup-buttons-confirm">
            <button
              type="button"
              onClick={() => imprimirPedido(updatedPedido)}
              className="revisa-print-button"
            >
              Imprimir (Insert)
            </button>
            <button
              type="button"
              ref={confirmButtonRef}
              onClick={handleConfirmarPedido}
              disabled={isSubmitting}
              className="revisa-confirm-button"
            >
              {isSubmitting ? "Salvando..." : "Confirmar Pedido"}
            </button>
          </div>
        </div>
      </div>

      {mensagemErro && (
        <div className="mensagem-erro">
          <span>{mensagemErro}</span>
          <button onClick={() => setMensagemErro("")}>✕</button>
        </div>
      )}
    </div>
  );
};

export default ConfirmarPedidoPopup;