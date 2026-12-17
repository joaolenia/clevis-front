import React, { useState, useEffect, useCallback } from 'react';
import CadastrarExtra from './CadastraExtra';
import { getAllCategories } from '../../services/category/categoryService';
import {
    getExtrasByCategory,
    deleteExtraById,
    cadastrarAdicional,
    cadastrarSabor,
} from '../../services/products/ExtrasService';
import './ListarExtras.css';

const formatarMoeda = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

const ListarExtras = ({ onClose }) => {
    const [tipo, setTipo] = useState('Adicionais');
    const [categoria, setCategoria] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [extras, setExtras] = useState([]);
    const [carregando, setCarregando] = useState(false);
    const [showCadastro, setShowCadastro] = useState(false);

    // Estados de edição inline
    const [editandoId, setEditandoId] = useState(null);
    const [editNome, setEditNome] = useState('');
    const [editPreco, setEditPreco] = useState('');
    const [salvandoEdicao, setSalvandoEdicao] = useState(false);
    const [erroEdicao, setErroEdicao] = useState('');

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const categoriasDoBackend = await getAllCategories();
                setCategorias(
                    Array.isArray(categoriasDoBackend) ? categoriasDoBackend : []
                );
            } catch (err) {
                console.error('Erro ao carregar categorias:', err);
            }
        };
        fetchCategorias();
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (editandoId !== null) {
                    setEditandoId(null);
                    setErroEdicao('');
                } else if (!showCadastro) {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, showCadastro, editandoId]);

    const fetchExtras = useCallback(async () => {
        if (!categoria) {
            setExtras([]);
            return;
        }
        setCarregando(true);
        try {
            const data = await getExtrasByCategory(tipo, categoria);
            setExtras(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Erro ao buscar extras:', err);
            setExtras([]);
        } finally {
            setCarregando(false);
        }
    }, [tipo, categoria]);

    useEffect(() => {
        setEditandoId(null);
        setErroEdicao('');
        fetchExtras();
    }, [fetchExtras]);

    const handleDelete = async (id) => {
        try {
            await deleteExtraById(tipo, id);
            fetchExtras();
        } catch (err) {
            console.error('Erro ao excluir extra:', err);
        }
    };

    const iniciarEdicao = (extra) => {
        setEditandoId(extra.id);
        setEditNome(extra.name || '');
        setEditPreco(
            extra.price !== undefined && extra.price !== null
                ? String(extra.price)
                : ''
        );
        setErroEdicao('');
    };

    const cancelarEdicao = () => {
        setEditandoId(null);
        setEditNome('');
        setEditPreco('');
        setErroEdicao('');
    };

    const salvarEdicao = async (extraOriginal) => {
        if (salvandoEdicao) return;

        const nomeLimpo = editNome.trim();
        const isAdicional = tipo === 'Adicionais';

        if (!nomeLimpo) {
            setErroEdicao('O nome não pode ficar vazio.');
            return;
        }

        if (isAdicional && (editPreco === '' || Number(editPreco) < 0)) {
            setErroEdicao('Informe um preço válido.');
            return;
        }

        // Se não houve alteração, apenas fecha o modo de edição
        const mesmoNome = nomeLimpo === (extraOriginal.name || '').trim();
        const mesmoPreco =
            !isAdicional ||
            Number(editPreco) === Number(extraOriginal.price || 0);

        if (mesmoNome && mesmoPreco) {
            cancelarEdicao();
            return;
        }

        setSalvandoEdicao(true);
        setErroEdicao('');

        try {
            // Substitui o registro no backend sem precisar de rota PUT
            await deleteExtraById(tipo, extraOriginal.id);

            if (isAdicional) {
                await cadastrarAdicional(nomeLimpo, categoria, editPreco);
            } else {
                await cadastrarSabor(nomeLimpo, categoria);
            }

            cancelarEdicao();
            await fetchExtras();
        } catch (err) {
            console.error('Erro ao editar extra:', err);
            setErroEdicao('Erro ao salvar alteração. Tente novamente.');
            await fetchExtras();
        } finally {
            setSalvandoEdicao(false);
        }
    };

    return (
        <div className="popup-overlay-lista" onClick={onClose}>
            <div
                className="popup-content-lista"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="lista-extras-header">
                    <div>
                        <h2>Extras e Sabores</h2>
                        <span className="lista-extras-sub">
                            Gerencie, edite ou exclua adicionais e sabores por categoria
                        </span>
                    </div>
                    <button
                        type="button"
                        className="close-button-lista"
                        onClick={onClose}
                        title="Fechar (Esc)"
                    >
                        ✕
                    </button>
                </div>

                <div className="filters-lista-extras">
                    <div className="tipo-tabs">
                        <button
                            type="button"
                            className={`tipo-tab ${tipo === 'Adicionais' ? 'active' : ''}`}
                            onClick={() => setTipo('Adicionais')}
                        >
                            Adicionais
                        </button>
                        <button
                            type="button"
                            className={`tipo-tab ${tipo === 'Sabores' ? 'active' : ''}`}
                            onClick={() => setTipo('Sabores')}
                        >
                            Sabores
                        </button>
                    </div>

                    <select
                        className="categoria-select-extras"
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                    >
                        <option value="">Selecione uma categoria...</option>
                        {categorias.map((cat, index) => (
                            <option key={index} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                {erroEdicao && <p className="extras-edit-error">{erroEdicao}</p>}

                <div className="extras-list">
                    {!categoria ? (
                        <p className="extras-empty">
                            Selecione uma categoria acima para visualizar.
                        </p>
                    ) : carregando ? (
                        <p className="extras-empty">Carregando...</p>
                    ) : extras.length === 0 ? (
                        <p className="extras-empty">
                            Nenhum registro encontrado em {categoria}.
                        </p>
                    ) : (
                        extras.map((extra) => {
                            const emEdicao = editandoId === extra.id;

                            return (
                                <div
                                    key={extra.id}
                                    className={`extra-item ${emEdicao ? 'editing' : ''}`}
                                >
                                    {emEdicao ? (
                                        <div className="extra-edit-row">
                                            <input
                                                type="text"
                                                className="extra-edit-input"
                                                value={editNome}
                                                onChange={(e) => setEditNome(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') salvarEdicao(extra);
                                                }}
                                                placeholder="Nome"
                                                disabled={salvandoEdicao}
                                                autoFocus
                                            />

                                            {tipo === 'Adicionais' && (
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    className="extra-edit-price-input"
                                                    value={editPreco}
                                                    onChange={(e) => setEditPreco(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') salvarEdicao(extra);
                                                    }}
                                                    placeholder="Preço"
                                                    disabled={salvandoEdicao}
                                                />
                                            )}

                                            <div className="extra-item-actions">
                                                <button
                                                    type="button"
                                                    className="save-button-extra-inline"
                                                    onClick={() => salvarEdicao(extra)}
                                                    disabled={salvandoEdicao}
                                                >
                                                    {salvandoEdicao ? '...' : 'Salvar'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="cancel-button-extra-inline"
                                                    onClick={cancelarEdicao}
                                                    disabled={salvandoEdicao}
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="extra-item-info">
                                                <strong>{extra.name}</strong>
                                                {extra.price !== undefined &&
                                                    extra.price !== null && (
                                                        <span className="extra-price-tag">
                                                            + {formatarMoeda(extra.price)}
                                                        </span>
                                                    )}
                                            </div>

                                            <div className="extra-item-actions">
                                                <button
                                                    type="button"
                                                    className="edit-button-extra"
                                                    onClick={() => iniciarEdicao(extra)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="delete-button-extra"
                                                    onClick={() => handleDelete(extra.id)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="lista-extras-footer">
                    <button
                        type="button"
                        className="add-button-lista"
                        onClick={() => setShowCadastro(true)}
                    >
                        + Cadastrar Novo Extra
                    </button>
                </div>

                {showCadastro && (
                    <CadastrarExtra
                        categoriaPadrao={categoria}
                        onClose={() => setShowCadastro(false)}
                        onSaved={() => fetchExtras()}
                    />
                )}
            </div>
        </div>
    );
};

export default ListarExtras;