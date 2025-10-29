import axios from 'axios';

const API_URL = 'http://localhost:3100/comandas'; 

export const updateComandaName = async (id, newName) => {
    console.log(newName)
  try {
    const response = await axios.patch(`${API_URL}/${id}`, { newName });
    return response.data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 409) {
        alert(`Erro: ${error.response.data.message}`);
      } else {
        alert(`Erro: ${error.response.data.message || 'Erro desconhecido'}`);
      }
    } else {
      alert('Erro ao conectar com o servidor.');
    }
  }
};

 export const updateComandaObservation = async (comandaid, observation) => {
  console.log(comandaid)
  console.log(observation)
  try {
    const response = await axios.patch(`${API_URL}/observation/${comandaid}`, { observation });
    return response.data;
  } catch (error) {
    console.error('Erro ao atualizar a observação da comanda:', error);
    throw error;
  }
};  

export const deleteComanda = async (id) => {
  try {
    await axios.delete(`${API_URL}/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Erro ao deletar a comanda:', error);
    throw error;
  }
};
