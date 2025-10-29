import axios from 'axios';

const API_URL = 'http://localhost:3100';

export const getExtrasByCategory = async (tipo, categoria) => {
    try {
        const url = tipo === 'Adicionais' 
            ? `${API_URL}/adicionais/category/${categoria}`
            : `${API_URL}/sabores/category/${categoria}`;
        
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Erro ao buscar ${tipo}:`, error);
        return [];
    }
};

export const deleteExtraById = async (tipo, id) => {
    try {
        const url = tipo === 'Adicionais' 
            ? `${API_URL}/adicionais/${id}`
            : `${API_URL}/sabores/${id}`;
        
        await axios.delete(url);
    } catch (error) {
        console.error(`Erro ao excluir ${tipo}:`, error);
    }
};


export const cadastrarAdicional = async (name, categoryName, price) => {
    try {
        const response = await axios.post(`${API_URL}/adicionais`, {
            name,
            categoryName,
            price: parseFloat(price),
        });
        console.log('Resposta da API:', response);
        return response.data;
    } catch (error) {
        console.error('Erro ao cadastrar adicional:', error);
        throw error;
    }
};

export const cadastrarSabor = async (name, categoryName) => {
    try {
        const response = await axios.post(`${API_URL}/sabores`, {
            name,
            categoryName,
        });
        console.log('Resposta da API:', response);
        return response.data;
    } catch (error) {
        console.error('Erro ao cadastrar sabor:', error);
        throw error;
    }
};
