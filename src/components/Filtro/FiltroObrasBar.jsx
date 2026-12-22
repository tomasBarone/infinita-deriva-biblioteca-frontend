import React from 'react';
import './FiltroObrasBar.css';

const FiltroObrasBar = ({
    mostrarFiltros,
    queryText,
    onQueryTextChange,
    corriente = '',
    onCorrienteChange,
    corrientes = [],
    subgenero = '',
    onSubgeneroChange,
    subgeneros = [],
    anioInicio,
    onAnioInicioChange,
    anioFin,
    onAnioFinChange,
    onFiltrar,
    onLimpiar
}) => {
    if (!mostrarFiltros) return null;

    const mostrarSelectCorriente =
        Array.isArray(corrientes) && corrientes.length > 0 && onCorrienteChange;
    const mostrarSelectSubgenero =
        Array.isArray(subgeneros) && subgeneros.length > 0 && onSubgeneroChange;

    return (
        <form onSubmit={onFiltrar} className="filtro-obras-bar">
            <div className="filtro-obras-bar__campo filtro-obras-bar__campo--busqueda">
                <label className="filtro-obras-bar__label">Buscar por Título o Autor</label>
                <input
                    type="text"
                    placeholder="Ej: Dostoievski, El Aleph..."
                    value={queryText}
                    onChange={(e) => onQueryTextChange(e.target.value)}
                    className="filtro-obras-bar__control"
                />
            </div>

            {mostrarSelectCorriente && (
                <div className="filtro-obras-bar__campo filtro-obras-bar__campo--corriente">
                    <label className="filtro-obras-bar__label">Corriente</label>
                    <select
                        value={corriente}
                        onChange={(e) => onCorrienteChange(e.target.value)}
                        className="filtro-obras-bar__control filtro-obras-bar__select"
                    >
                        <option value="">Todas las corrientes</option>
                        {corrientes.map((corr) => {
                            const valor = typeof corr === 'string' ? corr : (corr.id ?? corr.nombre);
                            const etiqueta = typeof corr === 'string' ? corr : (corr.nombre ?? corr);
                            return (
                                <option key={String(valor)} value={String(valor)}>
                                    {etiqueta}
                                </option>
                            );
                        })}
                    </select>
                </div>
            )}

            {mostrarSelectSubgenero && (
                <div className="filtro-obras-bar__campo filtro-obras-bar__campo--subgenero">
                    <label className="filtro-obras-bar__label">Subgénero</label>
                    <select
                        value={subgenero}
                        onChange={(e) => onSubgeneroChange(e.target.value)}
                        className="filtro-obras-bar__control filtro-obras-bar__select"
                    >
                        <option value="">Todos los subgéneros</option>
                        {subgeneros.map((sub) => {
                            const valor = typeof sub === 'string' ? sub : (sub.id ?? sub.nombre);
                            const etiqueta = typeof sub === 'string' ? sub : (sub.nombre ?? sub);
                            return (
                                <option key={String(valor)} value={String(valor)}>
                                    {etiqueta}
                                </option>
                            );
                        })}
                    </select>
                </div>
            )}

            <div className="filtro-obras-bar__campo filtro-obras-bar__campo--anio">
                <label className="filtro-obras-bar__label">Año Desde</label>
                <input
                    type="number"
                    placeholder="Ej: 1900"
                    value={anioInicio}
                    onChange={(e) => onAnioInicioChange(e.target.value)}
                    className="filtro-obras-bar__control"
                />
            </div>

            <div className="filtro-obras-bar__campo filtro-obras-bar__campo--anio">
                <label className="filtro-obras-bar__label">Año Hasta</label>
                <input
                    type="number"
                    placeholder="Ej: 2000"
                    value={anioFin}
                    onChange={(e) => onAnioFinChange(e.target.value)}
                    className="filtro-obras-bar__control"
                />
            </div>

            <div className="filtro-obras-bar__acciones">
                <button
                    type="submit"
                    className="filtro-obras-bar__btn filtro-obras-bar__btn--aplicar"
                >
                    Aplicar
                </button>

                <button
                    type="button"
                    onClick={onLimpiar}
                    className="filtro-obras-bar__btn filtro-obras-bar__btn--limpiar"
                >
                    Limpiar
                </button>
            </div>
        </form>
    );
};

export default FiltroObrasBar;