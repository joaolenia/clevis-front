import axios from 'axios';

const API_URL = 'http://localhost:3100/products/category';  


export const getProductsByCategory = async (categoria) => {
    try {
       
        const response = await axios.get(`${API_URL}/${encodeURIComponent(categoria)}`);
        return response.data; 
    } catch (error) {
        console.error('Erro ao buscar produtos por categoria:', error);
        throw error; 
    }
};
