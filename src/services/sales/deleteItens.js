import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const delItensComanda = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/itens/${id}`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao deletar iten da comanda:', error);
        throw error;
    }
};