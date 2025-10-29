import React, { useState } from 'react';
import './Home.css';
import { Link, useNavigate } from 'react-router-dom';
import fundo from "../img/Fundo.png";

const SENHA_CORRETA = "721996";

const Home = () => {
    const [showPasswordPopup, setShowPasswordPopup] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleReportsClick = (e) => {
        // Impede a navegação padrão do Link para mostrar o pop-up
        e.preventDefault(); 
        setShowPasswordPopup(true);
        setError('');
        setPasswordInput('');
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();

        if (passwordInput === SENHA_CORRETA) {
            // Senha correta: fecha o pop-up e navega
            setShowPasswordPopup(false);
            navigate('/relatorios');
        } else {
            // Senha incorreta: mostra erro
            setError('Senha incorreta. Tente novamente.');
            setPasswordInput('');
        }
    };

    const handleClosePopup = () => {
        setShowPasswordPopup(false);
        setPasswordInput('');
        setError('');
    };

    return (
        <div className="home-container" style={{ backgroundImage: `url(${fundo})` }}>
            <div className="overlay">

                <div className="buttons-container">
                    <Link to="/vendas">
                        <button className="button">Vendas</button>
                    </Link>
                    <Link to="/produtos">
                        <button className="button">Produtos</button>
                    </Link>
                    {/* Alterado para chamar a função que exibe o pop-up */}
                    <Link to="/relatorios" onClick={handleReportsClick}>
                        <button className="button">Relatórios</button>
                    </Link>
                </div>
            </div>

            {/* Pop-up de Senha */}
            {showPasswordPopup && (
                <div className="password-popup-overlay">
                    <div className="password-popup">
                        <button className="close-button" onClick={handleClosePopup}>✖</button>
                        <h2>Acesso Restrito</h2>
                        <p>Digite a senha de administrador para acessar os relatórios.</p>
                        <form onSubmit={handlePasswordSubmit}>
                            <input
                                type="password"
                                placeholder="******"
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                className="password-input"
                                autoFocus
                            />
                            {error && <p className="error-message">{error}</p>}
                            <button type="submit" className="submit-button">Acessar</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;