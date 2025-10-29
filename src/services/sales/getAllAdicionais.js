import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const getAdicionaisByCategoryName = async (name) => {
    try {
        const response = await axios.get(`${API_URL}/adicionais/category/${name}`);
        return response.data;  
    } catch (error) {
        console.error('Erro ao buscar Sabores:', error);
        throw error;
    }
};