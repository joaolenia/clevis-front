import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const createItem = async (name, price, quantity, comandaId, observation) => {
  try {
    const response = await axios.post(`${API_URL}/itens`, {
      name,
      price,
      quantity,
      comandaId,
      observation,
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao criar item:', error);
    throw error;
  }
};
