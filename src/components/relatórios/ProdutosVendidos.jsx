import React, { useState, useEffect } from 'react';
import { buscarVenda } from '../../services/relatórios/getalll';
import './ProdutosVendidos.css';

const PopUpItensVendidos = ({ fecharPopUp }) => {
    const [produtosVendidos, setProdutosVendidos] = useState([]);
    
    const fetchProdutosVendidos = async () => {
        try {
            const produtos = await buscarVenda(); 
            setProdutosVendidos(produtos);
        } catch (error) {
            console.error('Erro ao buscar produtos vendidos:', error);
        }
    };

    useEffect(() => {
        fetchProdutosVendidos(); 
    }, []);

    return (
        <div className="popup-overlay">
            <div className="popup-container">
                <button className="popup-close-btn-rel" onClick={fecharPopUp}>X</button>
                <h3>Itens Vendidos</h3>
                <div className="popup-content">
                    <ul className="popup-item-list">
                        {produtosVendidos.length > 0 ? (
                            produtosVendidos.map((produto, index) => (
                                <li key={index} className="popup-item">
                                    <span className="popup-item-name">{produto.nome}</span>
                                    <span className="popup-item-quantity">{produto.quantidadeVendida}x</span>
                                    <span className="popup-item-price">R$ {produto.totalVendido}</span>
                                </li>
                            ))
                        ) : (
                            <p>Sem produtos vendidos para esta venda.</p>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default PopUpItensVendidos;
