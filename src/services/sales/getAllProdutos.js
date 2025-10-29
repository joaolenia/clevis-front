import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const getAllProducts = async () => {
    try {
        const response = await axios.get(`${API_URL}/products`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao buscar Produtos:', error);
        throw error;
    }
};