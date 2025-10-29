import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * @param {string} nomeCategoria 
 * @returns {Promise}
 */
export const excluirCategoria = async (nomeCategoria) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/categories/${encodeURIComponent(nomeCategoria)}`);
        return response.data; 
    } catch (error) {
        console.error('Erro ao excluir categoria:', error);
        throw error;
    }
};
