import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100'; 

/**
 * @param {string} nomeCategoria 
 * @returns {Promise} 
 */
export const cadastrarCategoria = async (nomeCategoria) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/categories`, {
            name: nomeCategoria, 
        });
        return response.data; 
    } catch (error) {
        if (error.response && error.response.data) {
            throw new Error(error.response.data.message || 'Erro desconhecido ao cadastrar categoria');
        } else {
            throw new Error('Erro ao cadastrar categoria');
        }
    }
};


