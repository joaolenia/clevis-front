import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * @param {string} nomeAntigo 
 * @param {string} novoNome 
 * @returns {Promise} 
 */
export const editarCategoria = async (nomeAntigo, novoNome) => {
    try {
        const response = await axios.put(
            `${API_BASE_URL}/categories/${encodeURIComponent(nomeAntigo)}`,
            { name: novoNome }
        );
        return response.data; 
    } catch (error) {
        console.error('Erro ao editar categoria:', error);
        throw error;
    }
};
