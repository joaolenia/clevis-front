import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const getSaboresByCategoryName = async (name) => {
    try {
        const response = await axios.get(`${API_URL}/sabores/category/${name}`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao buscar Sabores:', error);
        throw error;
    }
};