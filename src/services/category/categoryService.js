import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * @returns {Promise<Array>}
 */
export const getAllCategories = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/categories`);
        return response.data.map(categoria => categoria.name);
    } catch (error) {
        console.error('Erro ao buscar categorias:', error);
        throw error; 
    }
};
