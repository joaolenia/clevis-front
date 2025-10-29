import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3100',
  headers: {
    'Content-Type': 'application/json',
  },
});

const criarVenda = async (vendaData) => {
  console.log(vendaData);
  try {
    const response = await api.post('/vendas', vendaData);
    return response.data.id;
  } catch (error) {
    console.error('Erro ao criar a venda:', error);
    throw error;
  }
};

const adicionarItensVenda = async (idVenda, idComanda, itensVendidos) => {
    console.log(idComanda);
  try {
    const response = await api.post(`/vendas/${idVenda}/itens/comanda/${idComanda}`, { itensVendidos });
    return response.data; 
  } catch (error) {
    console.error('Erro ao adicionar itens à venda:', error);
    throw error;
  }
};

export { criarVenda, adicionarItensVenda };
