    import React, { useState, useEffect, useRef } from 'react';
    import './CadastraComanda.css';
    import { cadastrarComanda } from '../../services/sales/cadastarComanda';

    const CadastrarComanda = ({ onClose, onSave }) => {
        const [nomeComanda, setNomeComanda] = useState('');
        const [loading, setLoading] = useState(false);
        const [error, setError] = useState(null); 

        const inputRef = useRef(null);

        useEffect(() => {
            if (inputRef.current) {
                inputRef.current.focus();
            }

            const handleHomeKeyPress = (event) => {
                if (event.key === 'Home') {
                    onClose(); 
                }
            };

            document.addEventListener('keydown', handleHomeKeyPress);

            return () => {
                document.removeEventListener('keydown', handleHomeKeyPress);
            };
        }, [onClose]);

        const handleChange = (e) => {
            setNomeComanda(e.target.value);
        };

        const handleSubmit = async (e) => {
            e.preventDefault();

            if (nomeComanda.trim()) {
                setLoading(true);
                setError(null); 

                try {
                    const idComanda = await cadastrarComanda(nomeComanda); 
                    onSave(idComanda,nomeComanda);
                    onClose(); 

                } catch (err) {
                    const erroMensagem = err.response?.data?.message || 'Erro ao cadastrar comanda';
                    setError(erroMensagem); 
                    console.error('Erro ao cadastrar comanda:', err);
                } finally {
                    setLoading(false);
                }
            } else {
                setError('Por favor, insira um nome para a comanda');
            }
        };

        return (
            <div className="popup-overlay-cad-com">
                <div className="popup-container-cad-com">
                    <div className="popup-header-cad-com">
                        <h3>Abrir Comanda</h3>
                        <button className="close-button-cad-com" onClick={onClose}>
                            ✖️
                        </button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="input-container-cad-com">
                            <label htmlFor="nomeComanda">Nome da Comanda</label>
                            <input
                                type="text"
                                id="nomeComanda"
                                value={nomeComanda}
                                onChange={handleChange}
                                placeholder="Digite o nome da comanda"
                                required
                                ref={inputRef} 
                            />
                        </div>

                        {error && <p className="error-message">{error}</p>} 

                        <div className="button-container-cad-com">
                            <button type="submit" className="save-button-cad-com" disabled={loading}>
                                {loading ? 'Salvando...' : 'Salvar'}
                            </button>
                            <button type="button" className="cancel-button-cad-com" onClick={onClose}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    export default CadastrarComanda;
