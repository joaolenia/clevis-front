import axios from 'axios';
const API_URL = 'http://localhost:3100';


export const buscarVendaPorId = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/vendas/${id}`);
    return response.data; 
  } catch (error) {
    console.error('Erro ao buscar venda por ID:', error);
    throw error; 
  }
};