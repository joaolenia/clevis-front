import React, { useState } from 'react';
import axios from 'axios';
import './ItemDelete.css';
import { delItensComanda } from '../../services/sales/deleteItens';

const ItemDelete = ({ id, onClose, onConfirm }) => {
    const [senha, setSenha] = useState('');
    const [erroSenha, setErroSenha] = useState(false);

    const handleConfirm = async () => {
        if (senha === '9090') {  
            try {
                await delItensComanda(id);
                onConfirm();
            } catch (error) {
                console.error('Erro ao deletar item:', error);
            }
        } else {
            setErroSenha(true);
        }
    };

    return (
        <div className="exc-popup-overlay">
            <div className="exc-popup-container">
                <div className="exc-popup-header">
                    <h3>Confirmação de Exclusão</h3>
                    <button className="exc-close-button" onClick={onClose}>
                        ✖️
                    </button>
                </div>
                <div className="exc-popup-body">
                    <p>
                        Atenção! Esta ação é irreversível. Tem certeza de que deseja excluir este item?
                    </p>
                    <input 
                        type="password" 
                        placeholder="Digite a senha para confirmar" 
                        value={senha} 
                        onChange={(e) => setSenha(e.target.value)} 
                        className="exc-password-input" 
                    />
                    {erroSenha && <p className="exc-error-message">Senha incorreta. Tente novamente.</p>}
                </div>
                <div className="exc-popup-footer">
                    <button className="exc-cancel-button" onClick={onClose}>
                        Cancelar
                    </button>
                    <button className="exc-confirm-button" onClick={handleConfirm}>
                        Confirmar Exclusão
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ItemDelete;
