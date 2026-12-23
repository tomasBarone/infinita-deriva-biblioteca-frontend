import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import libroService from '../../services/libroService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import LibroCard from '../../components/LibroCard/LibroCard';
import SeccionImagenParallax from '../../components/SeccionImagenParallax/SeccionImagenParallax';
import { obtenerImagenCorriente } from '../../data/imagenesCorrientes';
import './VistaCorriente.css';

const TAMANO_PAGINA = 12;

const VistaCorriente = () => {
    const { id } = useParams();

    const [libros, setLibros] = useState([]);
    const [corriente, setCorriente] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(0);
    const [totalElementos, setTotalElementos] = useState(0);

    // 1. Cargar metadata de la corriente solo cuando cambia el id
    useEffect(() => {
        let cancelado = false;

        const cargarCorriente = async () => {
            try {
                const dataCorrientes = await corrienteLiterariaService.obtenerTodos();
                if (cancelado) return;
                const corrienteActual = dataCorrientes.find((c) => c.id.toString() === id);
                setCorriente(corrienteActual ?? null);
            } catch (error) {
                console.error('Error al cargar la corriente literaria:', error);
            }
        };

        setPaginaActual(0);
        cargarCorriente();

        return () => {
            cancelado = true;
        };
    }, [id]);

    // 2. Cargar página de libros cuando cambia id o paginaActual
    const cargarLibros = useCallback(async (pagina) => {
        setCargando(true);
        try {
            const dataLibros = await libroService.getLibrosPorCorriente(id, pagina, TAMANO_PAGINA);
            const contenido = Array.isArray(dataLibros) ? dataLibros : (dataLibros?.content ?? []);

            setLibros(contenido);
            setTotalPaginas(dataLibros?.totalPages ?? 0);
            setTotalElementos(dataLibros?.totalElements ?? contenido.length);
            setPaginaActual(dataLibros?.number ?? pagina);
        } catch (error) {
            console.error('Error al cargar los libros de la corriente:', error);
            setLibros([]);
            setTotalPaginas(0);
            setTotalElementos(0);
        } finally {
            setCargando(false);
        }
    }, [id]);

    useEffect(() => {
        cargarLibros(paginaActual);
    }, [cargarLibros, paginaActual]);

    if (cargando && libros.length === 0) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', background: '#fcfaf2', minHeight: '100vh' }}>
                Cargando catálogo...
            </div>
        );
    }

    const imagenCorriente = obtenerImagenCorriente(corriente?.nombre);

    return (
        <div className="vista-corriente">
            {/* 1. FOTO PARALLAX */}
            <SeccionImagenParallax
                imagenUrl={imagenCorriente}
                fullHeight={true}
            />

            {/* 2. BANNER NEGRO EDITORIAL DESPUÉS DE LA FOTO */}
            <div className="vista-corriente__banner">
                <Link to="/catalogo" className="vista-corriente__volver">
                    ← Catálogo
                </Link>

                <p className="vista-corriente__siglo">
                    {corriente?.siglo || 'Archivo Literario'}
                </p>

                <h1 className="vista-corriente__titulo">
                    {corriente?.nombre || 'Corriente Literaria'}
                </h1>

                {corriente?.descripcion && (
                    <p className="vista-corriente__descripcion">
                        {corriente.descripcion}
                    </p>
                )}
            </div>

            {/* 3. CUERPO DE TÍTULOS */}
            <div className="vista-corriente__cuerpo">
                <p className="vista-corriente__contador">
                    {totalElementos} {totalElementos === 1 ? 'Título' : 'Títulos'}
                </p>

                <div className="vista-corriente__grid">
                    {libros.map((libro) => (
                        <LibroCard
                            key={libro.id}
                            id={libro.id}
                            titulo={libro.titulo}
                            autor={libro.autor}
                            precio={libro.precio}
                            anioPublicacion={libro.anioPublicacion}
                            ano={libro.ano}
                            imagenUrl={libro.imagenUrl}
                            generoNombre={corriente?.nombre}
                        />
                    ))}
                </div>

                {!cargando && libros.length === 0 && (
                    <div className="vista-corriente__vacio">
                        No hay obras registradas en esta corriente por el momento.
                    </div>
                )}

                {/* PAGINACIÓN */}
                {totalPaginas > 1 && (
                    <div className="vista-corriente__paginacion">
                        <button
                            className="vista-corriente__paginacion-btn"
                            disabled={cargando || paginaActual === 0}
                            onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 0))}
                        >
                            ← Anterior
                        </button>

                        <span className="vista-corriente__paginacion-info">
                            Página <strong>{paginaActual + 1}</strong> de <strong>{totalPaginas}</strong>
                        </span>

                        <button
                            className="vista-corriente__paginacion-btn"
                            disabled={cargando || paginaActual + 1 >= totalPaginas}
                            onClick={() => setPaginaActual((prev) => Math.min(prev + 1, totalPaginas - 1))}
                        >
                            Siguiente →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VistaCorriente;