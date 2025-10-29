import React from 'react';
import './ConfirmacaoExclusao.css';

const ConfirmacaoExclusao = ({ onClose, onConfirm }) => {
    return (
        <div className="popup-overlay-confirm">
            <div className="popup-container-confirm">
                <div className="popup-header-confirm">
                    <h3>Confirmação de Exclusão</h3>
                    <button className="close-button-confirm" onClick={onClose}>
                        ✖️
                    </button>
                </div>
                <div className="popup-body-confirm">
                    <p>
                        Atenção! Esta ação é crítica. Ao excluir esta categoria, todos os produtos relacionados
                        a ela também serão removidos permanentemente. Tem certeza de que deseja continuar?
                    </p>
                </div>
                <div className="popup-footer-confirm">
                    <button className="cancel-button-del-cat" onClick={onClose}>
                        Cancelar
                    </button>
                    <button className="confirm-button-del-cat" onClick={onConfirm}>
                        Confirmar Exclusão
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmacaoExclusao;
