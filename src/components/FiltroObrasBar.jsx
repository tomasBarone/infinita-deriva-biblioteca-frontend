import React from 'react';

export const normalizarTexto = (texto = '') =>
    texto
        .toString()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

export const filtrarObras = (libros = [], filtros = {}) => {
    const q = normalizarTexto(filtros.query || '');
    const desde = filtros.desde !== '' && filtros.desde != null ? Number(filtros.desde) : null;
    const hasta = filtros.hasta !== '' && filtros.hasta != null ? Number(filtros.hasta) : null;

    return libros.filter((libro) => {
        const tituloNorm = normalizarTexto(libro.titulo);
        const autorNorm = normalizarTexto(libro.autor);
        const coincideTexto = !q || tituloNorm.includes(q) || autorNorm.includes(q);

        const anioLibro = libro.anioPublicacion ?? libro.ano ?? null;
        const coincideDesde = desde === null || (anioLibro !== null && Number(anioLibro) >= desde);
        const coincideHasta = hasta === null || (anioLibro !== null && Number(anioLibro) <= hasta);

        return coincideTexto && coincideDesde && coincideHasta;
    });
};

const inputStyle = {
    padding: '9px 14px',
    borderRadius: '2px',
    border: '1px solid #d4cebd',
    fontSize: '0.9rem',
    backgroundColor: '#ffffff',
    color: '#1a1917',
    outline: 'none'
};

const labelStyle = {
    fontSize: '0.7rem',
    fontWeight: '600',
    color: '#70695d',
    letterSpacing: '1px',
    textTransform: 'uppercase'
};

const FiltroObrasBar = ({
    mostrarFiltros,
    queryText,
    onQueryTextChange,
    anioInicio,
    onAnioInicioChange,
    anioFin,
    onAnioFinChange,
    onFiltrar,
    onLimpiar
}) => {
    if (!mostrarFiltros) return null;

    return (
        <form
            onSubmit={onFiltrar}
            style={{
                backgroundColor: 'transparent',
                padding: '10px 0 30px 0',
                marginBottom: '40px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '15px',
                alignItems: 'flex-end',
                justifyContent: 'center',
                borderBottom: '1px solid #e5dec9',
                fontFamily: 'system-ui, sans-serif',
                animation: 'fadeIn 0.3s ease-in-out'
            }}
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: '1 1 280px' }}>
                <label style={labelStyle}>Buscar por Título o Autor</label>
                <input
                    type="text"
                    placeholder="Ej: Dostoievski, El Aleph..."
                    value={queryText}
                    onChange={(e) => onQueryTextChange(e.target.value)}
                    style={inputStyle}
                />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: '0 1 130px' }}>
                <label style={labelStyle}>Año Desde</label>
                <input
                    type="number"
                    placeholder="Ej: 1900"
                    value={anioInicio}
                    onChange={(e) => onAnioInicioChange(e.target.value)}
                    style={inputStyle}
                />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: '0 1 130px' }}>
                <label style={labelStyle}>Año Hasta</label>
                <input
                    type="number"
                    placeholder="Ej: 2000"
                    value={anioFin}
                    onChange={(e) => onAnioFinChange(e.target.value)}
                    style={inputStyle}
                />
            </div>

            <div style={{ display: 'flex', gap: '10px', height: '38px', alignItems: 'center' }}>
                <button
                    type="submit"
                    style={{
                        backgroundColor: '#2c1810',
                        color: '#fcfaf2',
                        border: 'none',
                        padding: '0 20px',
                        height: '38px',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '0.75rem',
                        letterSpacing: '1px',
                        textTransform: 'uppercase'
                    }}
                >
                    Aplicar
                </button>

                <button
                    type="button"
                    onClick={onLimpiar}
                    style={{
                        backgroundColor: 'transparent',
                        color: '#2c1810',
                        border: '1px solid #2c1810',
                        padding: '0 16px',
                        height: '38px',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        letterSpacing: '1px',
                        textTransform: 'uppercase'
                    }}
                >
                    Limpiar
                </button>
            </div>
        </form>
    );
};

export default FiltroObrasBar;