import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * @param {string} nomeCategoria 
 * @returns {Promise}
 */
export const deleteProduct = async (nomeProduto) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/products/${encodeURIComponent(nomeProduto)}`);
        return response.data; 
    } catch (error) {
        console.error('Erro ao excluir Produto:', error);
        throw error;
    }
};
