import axios from 'axios';
const API_URL = 'http://localhost:3100';


export const buscarVenda= async () => {
  try {
    const response = await axios.get(`${API_URL}/vendas/`);
    return response.data; 
  } catch (error) {
    console.error('Erro ao buscar itens vendidos', error);
    throw error; 
  }
};





export const buscarTodasVendas= async () => {
    try {
      const response = await axios.get(`${API_URL}/vendas/all`);
      return response.data; 
    } catch (error) {
      console.error('Erro ao buscar venda :', error);
      throw error; 
    }
  };