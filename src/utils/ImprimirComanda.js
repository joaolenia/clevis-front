const imprimirComanda = (pedido, total, pago, desconto, troco,observacaoComanda, comandaName) => {
  const larguraMaxima = 28; // largura estimada para impressora térmica 58mm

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

  const gerarLinha = (nome, quantidade, valor, observacao) => {
    const nomeQuebrado = quebrarLinha(nome, larguraMaxima);
    const formatarObservacao = (obs) => quebrarLinha(obs, larguraMaxima).join("\n");

    const quantidadeFormatada = `Qtd: ${quantidade}`;
    const valorFormatado = `R$: ${(parseFloat(valor) || 0).toFixed(2)}`;

    return (
      `${nomeQuebrado.join("\n")}\n${quantidadeFormatada} | ${valorFormatado}` +
      (observacao ? `\nObs: (${formatarObservacao(observacao)})` : "") +
      `\n_________________________`
    );
  };

  const pedidoFormatado = pedido
    .map((item) =>
      gerarLinha(item.name, item.quantity, item.price, item.observation || "")
    )
    .join("\n");

  const dataHoraFormatada = new Date().toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

  const totalComDesconto = parseFloat(total) || 0;
  const subtotal = totalComDesconto + (parseFloat(desconto) || 0);
  const pagoFormatado = `R$: ${(parseFloat(pago) || 0).toFixed(2)}`;
  const trocoFormatado = `R$: ${(Math.max(0, parseFloat(troco) || 0)).toFixed(2)}`;
  const descontoFormatado = `R$: ${(parseFloat(desconto) || 0).toFixed(2)}`;
  const totalFormatado = `R$: ${totalComDesconto.toFixed(2)}`;
  const subtotalFormatado = `R$: ${subtotal.toFixed(2)}`;

  const conteudoImpressao = `
   CLEVI'S LANCHONETE

AV. Presidente Getúlio Vargas, 544 - Centro, Cruz Machado.
FONE: (42) 9874-8652
CNPJ: 50.884.776/0001-90

 ------- COMANDA -------
Cliente: ${comandaName || "Sem número"}
Data: ${dataHoraFormatada}
________________________

${pedidoFormatado}

Subtotal: ${subtotalFormatado}
Desconto: ${descontoFormatado}
Total: ${totalFormatado}
Pago: ${pagoFormatado}
Troco: ${trocoFormatado}

OBS: (${observacaoComanda})

   *SEM VALOR FISCAL*
`;

  const printWindow = window.open("", "", "width=300,height=600");
  printWindow.document.write(`
    <pre style="
      font-size: 16px;
      font-weight: bold;
      font-family: monospace;
      margin: 0;
      padding: 0;
      white-space: pre-wrap;
    ">${conteudoImpressao}</pre>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
};

export { imprimirComanda };
