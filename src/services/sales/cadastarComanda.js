import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100'; 

/**
 * @param {string} nomeComanda 
 * @returns {Promise} 
 */
export const cadastrarComanda = async (nomeComanda) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/comandas`, {
            name: nomeComanda, 
        });
        return response.data.id; 
    } catch (err) {
    throw err; 
  }
}


