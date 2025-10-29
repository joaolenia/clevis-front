import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * Função para editar o produto
 * @param {string} nomeProduto 
 * @param {Object} produto 
 * @returns {Promise} 
 */
export const editarProduto = async (nomeProduto, produto) => {
    console.log(nomeProduto);
    try {
        const response = await axios.put(
            `${API_BASE_URL}/products/${encodeURIComponent(nomeProduto)}`,
            produto
        );
        return response.data;
    } catch (error) {
        console.error('Erro ao editar produto:', error);
        throw error;
    }
};
