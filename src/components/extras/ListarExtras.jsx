
import React, { useState, useEffect } from 'react';
import CadastrarExtra from './CadastraExtra';
import { getAllCategories } from '../../services/category/categoryService';
import { getExtrasByCategory } from '../../services/products/ExtrasService';
import { deleteExtraById } from '../../services/products/ExtrasService';
import './ListarExtras.css';

const ListarExtras = ({ onClose }) => {
    const [tipo, setTipo] = useState('Adicionais');
    const [categoria, setCategoria] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [extras, setExtras] = useState([]);
    const [showCadastro, setShowCadastro] = useState(false);

    useEffect(() => {
        const fetchCategorias = async () => {
            const categoriasDoBackend = await getAllCategories();
            setCategorias(categoriasDoBackend);
        };
        fetchCategorias();
    }, []);

    useEffect(() => {
        if (categoria) {
            fetchExtras();
        }
    }, [tipo, categoria]);

    const fetchExtras = async () => {
        const data = await getExtrasByCategory(tipo, categoria);
        setExtras(data);
    };

    const handleDelete = async (id) => {
        await deleteExtraById(tipo, id);
        fetchExtras();
    };

    return (
        <div className="popup-overlay-lista">
            <div className="popup-content-lista">
                <button className="close-button-lista" onClick={onClose}>X</button>
                <h2>Listar Extras</h2>

                <div className="filters">
                    <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                        <option value="Adicionais">Adicionais</option>
                        <option value="Sabores">Sabores</option>
                    </select>

                    <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                        <option value="">Selecione uma categoria</option>
                        {categorias.map((cat, index) => (
                            <option key={index} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                <div className="extras-list">
                    {extras.length === 0 ? (
                        <p>Nenhum extra encontrado.</p>
                    ) : (
                        extras.map((extra) => (
                            <div key={extra.id} className="extra-item">
                                <span>{extra.name} {extra.price ? `- R$ ${extra.price}` : ''}</span>
                                <button className="delete-button" onClick={() => handleDelete(extra.id)}>Excluir</button>
                            </div>
                        ))
                    )}
                </div>

                <button className="add-button-lista" onClick={() => setShowCadastro(true)}>Cadastrar Extra</button>

                {showCadastro && <CadastrarExtra onClose={() => setShowCadastro(false)} />}
            </div>
        </div>
    );
};

export default ListarExtras;
