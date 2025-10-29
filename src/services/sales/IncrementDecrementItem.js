
import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const incrementItem = async (itemId) => {
    try {
        const response = await axios.patch(`${API_URL}/itens/increment/${itemId}`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao incrementar item:', error);
        throw error;
    }
};

export const decrementItem = async (itemId) => {
    try {
        const response = await axios.patch(`${API_URL}/itens/decrement/${itemId}`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao decrementar item:', error);
        throw error;
    }
};

export const decrementQuantidade = async (itemId, quantidade) => {
  try {
    const response = await axios.patch(`${API_URL}/itens/decrementDiv/${itemId}`, { quantidade });
    return response.data;
  } catch (error) {
    console.error('Erro ao decrementar item:', error);
    throw error;
  }
};


