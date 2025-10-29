import React, { useState, useEffect } from 'react';
import './CadastrarExtra.css';
import { getAllCategories } from '../../services/category/categoryService';
import { cadastrarAdicional, cadastrarSabor } from '../../services/products/ExtrasService';

const CadastrarExtra = ({ onClose }) => {
    const [titulo, setTitulo] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
    const [tipo, setTipo] = useState('');
    const [preco, setPreco] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); // Evita múltiplos envios

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(categoriasDoBackend);
            } catch (err) {
                console.error('Erro ao carregar categorias:', err);
                setError('Erro ao carregar categorias');
            }
        };
        fetchCategorias();
    }, []);

    const handleSave = async (event) => {
        event.preventDefault(); // Impede o comportamento padrão do form
    
        // Verifica se a operação já está em andamento
        if (isSubmitting || loading) return;
    
        // Valida campos obrigatórios
        if (!titulo || !categoriaSelecionada || !tipo || (tipo === 'Adicional' && !preco)) {
            setError('Por favor, preencha todos os campos obrigatórios.');
            return;
        }
    
        // Inicia a submissão
        setIsSubmitting(true);
        setLoading(true);
        setError(''); // Limpa erros anteriores
    
        try {
            // Chama a função adequada de acordo com o tipo
            if (tipo === 'Adicional') {
                await cadastrarAdicional(titulo, categoriaSelecionada, preco);
            } else {
                await cadastrarSabor(titulo, categoriaSelecionada);
            }
    
            
            // Limpa os campos do formulário após o sucesso
            setTitulo('');
            setCategoriaSelecionada('');
            setTipo('');
            setPreco('');
        } catch (err) {
            console.error('Erro ao cadastrar o extra:', err); // Isso vai mostrar mais detalhes do erro
            setError('Erro ao cadastrar o extra.');
        
        } finally {
            // Finaliza a submissão
            setLoading(false);
            setIsSubmitting(false); // Impede múltiplos envios
        }
    };
    

    return (
        <div className="popup-overlay-extra">
            <div className="popup-content-extra">
                <button className="close-button-extra" onClick={onClose}>X</button>
                <h2>Cadastrar Extra</h2>

                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleSave}> {/* Garante que o submit não ocorra por padrão */}
                    <div className="input-group-extra">
                        <label htmlFor="titulo">Título:</label>
                        <input
                            type="text"
                            id="titulo"
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                        />
                    </div>

                    <div className="input-group-extra">
                        <label htmlFor="categoria">Categoria:</label>
                        <select
                            id="categoria"
                            value={categoriaSelecionada}
                            onChange={(e) => setCategoriaSelecionada(e.target.value)}
                        >
                            <option value="">Selecione uma categoria</option>
                            {categorias.map((categoria, index) => (
                                <option key={index} value={categoria}>
                                    {categoria}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group-extra">
                        <label htmlFor="tipo">Tipo:</label>
                        <select
                            id="tipo"
                            value={tipo}
                            onChange={(e) => setTipo(e.target.value)}
                        >
                            <option value="">Selecione um tipo</option>
                            <option value="Adicional">Adicional</option>
                            <option value="Sabor">Sabor</option>
                        </select>
                    </div>

                    {tipo === 'Adicional' && (
                        <div className="input-group-extra">
                            <label htmlFor="preco">Preço:</label>
                            <input
                                type="number"
                                id="preco"
                                value={preco}
                                onChange={(e) => setPreco(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="popup-buttons-extra">
                        <button
                            type="submit"
                            className="save-button-extra"
                            disabled={loading || isSubmitting}
                        >
                            {loading ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CadastrarExtra;
