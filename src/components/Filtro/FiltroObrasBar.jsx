import React from 'react';
import './FiltroObrasBar.css';

export const normalizarTexto = (texto = '') =>
    texto
        .toString()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

const extraerSubgenerosLibro = (libro) => {
    if (!libro) return [];

    const candidatos = [];

    if (Array.isArray(libro.subgeneros)) candidatos.push(...libro.subgeneros);
    if (Array.isArray(libro.subgeneroIds)) {
        candidatos.push(...libro.subgeneroIds.map((id) => ({ id })));
    }
    if (libro.subgenero != null) candidatos.push(libro.subgenero);
    if (libro.subGenero != null) candidatos.push(libro.subGenero);

    const idPlano = libro.subgeneroId ?? libro.idSubgenero ?? libro.subgenero_id ?? null;
    const nombrePlano =
        libro.subgeneroNombre ??
        libro.nombreSubgenero ??
        libro.subgenero_nombre ??
        null;

    if (idPlano != null || nombrePlano != null) {
        candidatos.push({ id: idPlano, nombre: nombrePlano });
    }

    return candidatos
        .map((item) => {
            if (typeof item === 'string' || typeof item === 'number') {
                return { id: String(item), nombreNorm: normalizarTexto(item) };
            }
            const id = item?.id ?? item?.subgeneroId ?? null;
            const nombre = item?.nombre ?? item?.nombreSubgenero ?? '';
            return {
                id: id != null ? String(id) : null,
                nombreNorm: normalizarTexto(nombre)
            };
        })
        .filter((x) => x.id != null || x.nombreNorm);
};

export const filtrarObras = (libros = [], filtros = {}, catalogoSubgeneros = []) => {
    const q = normalizarTexto(filtros.query || '');
    const subgeneroRaw = filtros.subgenero ? String(filtros.subgenero).trim() : '';
    const subgeneroNorm = normalizarTexto(subgeneroRaw);

    const subSeleccionado = catalogoSubgeneros.find((s) => {
        if (typeof s === 'string') return normalizarTexto(s) === subgeneroNorm;
        return (
            String(s?.id ?? '') === subgeneroRaw ||
            normalizarTexto(s?.nombre ?? '') === subgeneroNorm
        );
    });

    const subSeleccionadoId =
        subSeleccionado && typeof subSeleccionado === 'object' && subSeleccionado.id != null
            ? String(subSeleccionado.id)
            : null;

    const subSeleccionadoNombreNorm = subSeleccionado
        ? normalizarTexto(
              typeof subSeleccionado === 'string' ? subSeleccionado : subSeleccionado.nombre
          )
        : subgeneroNorm;

    const desde = filtros.desde !== '' && filtros.desde != null ? Number(filtros.desde) : null;
    const hasta = filtros.hasta !== '' && filtros.hasta != null ? Number(filtros.hasta) : null;

    return libros.filter((libro) => {
        const tituloNorm = normalizarTexto(libro.titulo);
        const autorNorm = normalizarTexto(libro.autor);
        const coincideTexto = !q || tituloNorm.includes(q) || autorNorm.includes(q);

        let coincideSubgenero = true;
        if (subgeneroRaw) {
            const subsLibro = extraerSubgenerosLibro(libro);
            coincideSubgenero = subsLibro.some((s) => {
                const matchId =
                    (subSeleccionadoId && s.id === subSeleccionadoId) ||
                    (s.id != null && s.id === subgeneroRaw);
                const matchNombre =
                    subSeleccionadoNombreNorm &&
                    s.nombreNorm &&
                    s.nombreNorm === subSeleccionadoNombreNorm;
                return matchId || matchNombre;
            });
        }

        const anioLibro = libro.anioPublicacion ?? libro.ano ?? null;
        const coincideDesde = desde === null || (anioLibro !== null && Number(anioLibro) >= desde);
        const coincideHasta = hasta === null || (anioLibro !== null && Number(anioLibro) <= hasta);

        return coincideTexto && coincideSubgenero && coincideDesde && coincideHasta;
    });
};

const FiltroObrasBar = ({
    mostrarFiltros,
    queryText,
    onQueryTextChange,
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

            {mostrarSelectSubgenero && (
                <div className="filtro-obras-bar__campo filtro-obras-bar__campo--subgenero">
                    <label className="filtro-obras-bar__label">Subgénero</label>
                    <select
                        value={subgenero}
                        onChange={(e) => onSubgeneroChange(e.target.value)}
                        className="filtro-obras-bar__control filtro-obras-bar__select"
                    >
                        <option value="">Seleccione subgénero</option>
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