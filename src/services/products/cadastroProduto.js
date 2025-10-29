import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * Função para cadastrar um novo produto no backend.
 * @param {Object} produtoData 
 * @param {string} produtoData.name 
 * @param {number} produtoData.price 
 * @param {string} produtoData.category 
 * @param {string} produtoData.image 
 * @returns {Promise<Object>}
 */
export const cadastrarProduto = async (produtoData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/products`, produtoData);
        return response.data;  
    } catch (error) {
        console.error('Erro ao cadastrar produto:', error);
        throw error;
    }
};
