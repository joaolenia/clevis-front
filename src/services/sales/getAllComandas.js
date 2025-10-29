import axios from 'axios';

const API_URL = 'http://localhost:3100';  // URL base do seu backend

export const getComandas = async () => {
    try {
        const response = await axios.get(`${API_URL}/comandas`);
        return response.data;  // Retorna as comandas da resposta
    } catch (error) {
        console.error('Erro ao buscar comandas:', error);
        throw error;
    }
};
