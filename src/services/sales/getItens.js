import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const getItensComanda = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/itens/get/${id}`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao buscar itens da comanda:', error);
        throw error;
    }
};