import axios from 'axios';

const API_BASE_URL = 'http://localhost:3100';

/**
 * @param {File} file 
 * @returns {Promise<Object>} 
 */
export const uploadImagem = async (file) => {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post(`${API_BASE_URL}/upload/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data; 
    } catch (error) {
        console.error('Erro ao fazer upload da imagem:', error);
        throw error;
    }
};
