import React, { useState, useEffect } from "react";
import "./ConfirmarPedidoPopup.css";
import { createItem } from "../../services/sales/createItem";
import { getSaboresByCategoryName } from "../../services/sales/getAllSabores";
import { getAdicionaisByCategoryName } from "../../services/sales/getAllAdicionais";

const ConfirmarPedidoPopup = ({ pedido, comandaName, comandaId, onConfirm, onClose }) => {
  const [updatedPedido, setUpdatedPedido] = useState(pedido);
  const [clientName, setClientName] = useState(comandaName);
  const [initialFocus, setInitialFocus] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saboresVisiveis, setSaboresVisiveis] = useState({});
  const [saboresPorCategoria, setSaboresPorCategoria] = useState({});
  const [adicionaisVisiveis, setAdicionaisVisiveis] = useState({});
  const [adicionaisDisponiveis, setAdicionaisDisponiveis] = useState({});
  const [quantidadesGramas, setQuantidadesGramas] = useState({});
  const [mensagemErro, setMensagemErro] = useState('');


  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);

    if (initialFocus) {
      const confirmButton = document.querySelector(".revisa-confirm-button");
      if (confirmButton) confirmButton.focus();
      setInitialFocus(false);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [updatedPedido, initialFocus]);


  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !isSubmitting) {
      e.preventDefault();
      handleConfirmarPedido();
    } else if (e.key === "Insert") {
      imprimirPedido(updatedPedido);
    }
  };

  const handlePriceChange = (index, value) => {
    const newPedido = [...updatedPedido];
    newPedido[index].price = parseFloat(value) || 0;
    setUpdatedPedido(newPedido);
  };

  const handleGramasChange = (index, gramas) => {
    const novoPedido = [...updatedPedido];
    const item = novoPedido[index];

    if (gramas === "") {
      // Se campo estiver vazio, resetar para 0 temporariamente
      setQuantidadesGramas((prev) => ({ ...prev, [index]: "" }));
      item.price = 0;
      item.quantity = 1;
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
          [item.category]: sabores.map(s => s.name),
        }));
      } catch (error) {
        console.error("Erro ao buscar sabores:", error);
      }
    }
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
            ? itens.filter(i => i !== sabor)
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
            ? itens.filter(i => i !== label)
            : [...itens, label];

          return {
            ...item,
            observation: atualizados.join(", "),
            price: parseFloat(novoPreco.toFixed(2)), // garante número com 2 casas
          };
        }
        return item;
      })
    );
  };

  const handleConfirmarPedido = async () => {
    if (isSubmitting) return;

    // 🔒 Validação de sorvete com gramas vazias
    const sorveteInvalido = updatedPedido.some((item, index) => {
      return item.category === "Sorvetes por (Kg)" && (!quantidadesGramas[index] || quantidadesGramas[index] <= 0);
    });

    if (sorveteInvalido) {
      setMensagemErro("Preencha a quantidade em gramas para todos os sorvetes antes de confirmar o pedido.");
      return;
    }

    setIsSubmitting(true);
    try {
      for (const item of updatedPedido) {
        await createItem(item.name, item.price, item.quantity, comandaId, item.observation);
      }
      onConfirm(updatedPedido);
    } catch (error) {
      console.error("Erro ao confirmar pedido:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const imprimirPedido = (pedido) => {
    const larguraMaxima = 22;
    const quebrarLinha = (texto, maxLargura) => {
      let linhas = [];
      while (texto.length > maxLargura) {
        let quebra = texto.lastIndexOf(" ", maxLargura);
        if (quebra === -1) quebra = maxLargura;
        linhas.push(texto.slice(0, quebra).trim());
        texto = texto.slice(quebra).trim();
      }
      if (texto.length > 0) linhas.push(texto);
      return linhas;
    };

    const gerarLinha = (nome, quantidade, observacao) => {
      let nomeQuebrado = quebrarLinha(nome, larguraMaxima);
      const formatarObservacao = (obs) => quebrarLinha(obs, larguraMaxima).join("\n");
      return `${nomeQuebrado.join("\n")}\n  Quantidade: ${quantidade}\n${observacao ? `Obs:\n${formatarObservacao(observacao)}` : ""}`;
    };

    const pedidoFormatado = pedido
      .map((item) => gerarLinha(item.name, item.quantity, item.observation || ""))
      .join("\n\n");

    const dataHoraFormatada = new Date().toLocaleString("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    });

    const conteudoImpressao = `****** PEDIDO ******\n${dataHoraFormatada}\nCliente: ${clientName || "Não informado"}\n\n${pedidoFormatado}\n\n********************`;

    const printWindow = window.open("", "", "width=500,height=400");
    printWindow.document.write(`<pre style="font-size: 20px; margin: 0; padding: 0;">${conteudoImpressao}</pre>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    <div className="revisa-confirmar-pedido-popup-overlay">
      <div className="revisa-confirmar-pedido-popup">
        <button className="revisa-popup-close-button" onClick={onClose}>✖</button>

        <div className="revisa-popup-content">
          <h2>Confirmar Pedido</h2>
          <input
            type="text"
            placeholder="Nome do cliente (opcional)"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="revisa-client-name-input"
          />

          <div className="revisa-pedido-info">
            {updatedPedido.map((item, index) => {
              const isSorveteKg = item.category === "Sorvetes por (Kg)";
              return (
                <div key={index} className="revisa-pedido-item">
                  <div className="revisa-produto-info">
                    <span>{item.name}</span>
                    <button cla onClick={() => toggleSabores(index)}>⬇️</button>
                    <button onClick={() => toggleAdicionais(index)}>➕</button>
                  </div>

                  {isSorveteKg && (
                    <input
                      type="number"
                      placeholder="Quantidade em gramas"
                      value={quantidadesGramas[index] || ""}
                      onChange={(e) => handleGramasChange(index, e.target.value)}
                      className="revisa-observation-input"
                      min={1}
                    />
                  )}

                  {saboresVisiveis[index] && (
                    <div className="revisa-sabores-dropdown">
                      {saboresPorCategoria[item.category]?.map((sabor) => (
                        <div
                          key={sabor}
                          className={`revisa-sabor-opcao ${item.observation?.split(", ").includes(sabor) ? "revisa-selecionado" : ""
                            }`}
                          onClick={() => handleSelecionarSabor(index, sabor)}
                        >
                          {sabor}
                        </div>
                      ))}
                    </div>
                  )}

                  {adicionaisVisiveis[index] && (
                    <div className="revisa-adicionais-dropdown">
                      {adicionaisDisponiveis[index]?.map((adicional) => (
                        <div
                          key={adicional.name}
                          className={`revisa-adicional-opcao ${item.observation?.split(", ").includes(`Adicional: ${adicional.name}`)
                            ? "revisa-selecionado"
                            : ""
                            }`}
                          onClick={() => handleSelecionarAdicional(index, adicional)}
                        >
                          {adicional.name} (+R${adicional.price})
                        </div>
                      ))}
                    </div>
                  )}

                  <span>
                    {item.quantity}x{" "}
                    <span
                      className="revisa-editable-price"
                      contentEditable={!isSorveteKg}
                      suppressContentEditableWarning
                      onBlur={(e) => handlePriceChange(index, e.target.innerText)}
                    >
                      {Number(item.price).toFixed(2)}
                    </span>

                  </span>

                  <input
                    type="text"
                    placeholder="Observação (opcional)"
                    value={item.observation || ""}
                    onChange={(e) =>
                      setUpdatedPedido((prev) =>
                        prev.map((it, idx) =>
                          idx === index ? { ...it, observation: e.target.value } : it
                        )
                      )
                    }
                    className="revisa-observation-input"
                  />
                </div>
              );
            })}
          </div>

          <div className="revisa-popup-buttons-confirm">
            <button onClick={() => imprimirPedido(updatedPedido)} className="revisa-print-button">Imprimir</button>
            <button onClick={handleConfirmarPedido} className="revisa-confirm-button">Confirmar</button>
          </div>
        </div>
      </div>
      <div>{mensagemErro && (
        <div className="mensagem-erro">
          {mensagemErro}
          <button onClick={() => setMensagemErro('')}>x</button>
        </div>
      )}</div>
    </div>


  );
};

export default ConfirmarPedidoPopup;
