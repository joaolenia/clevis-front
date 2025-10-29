import axios from 'axios';
const API_URL = 'http://localhost:3100';
/**
 * Função para buscar vendas por data.
 * @param {string} data
 * @returns {Promise}
 */
export const buscarVendasPorData = async (data) => {
  try {
    const response = await axios.get(`${API_URL}/vendas/data?data=${data}`);
    return response.data; 
  } catch (error) {
    console.error('Erro ao buscar vendas:', error);
    throw error;
  }
};
