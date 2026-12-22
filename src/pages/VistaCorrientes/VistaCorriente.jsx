import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import libroService from '../../services/libroService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import subgeneroService from '../../services/subgeneroService';
import LibroCard from '../../components/LibroCard/LibroCard';
import SeccionImagenParallax from '../../components/SeccionImagenParallax/SeccionImagenParallax';
import FiltroObrasBar from '../../components/Filtro/FiltroObrasBar';
import { obtenerImagenCorriente } from '../../data/imagenesCorrientes';
import './VistaCorriente.css';

const TAMANO_PAGINA = 10;

const VistaCorriente = () => {
    const { id } = useParams();

    const [librosPage, setLibrosPage] = useState(null);
    const [paginaActual, setPaginaActual] = useState(0);
    const [subgeneros, setSubgeneros] = useState([]);
    const [corriente, setCorriente] = useState(null);
    const [cargando, setCargando] = useState(true);

    const [mostrarFiltros, setMostrarFiltros] = useState(false);
    const [queryText, setQueryText] = useState('');
    const [subgeneroFiltro, setSubgeneroFiltro] = useState('');
    const [anioInicio, setAnioInicio] = useState('');
    const [anioFin, setAnioFin] = useState('');

    const [filtrosAplicados, setFiltrosAplicados] = useState({
        query: '',
        subgeneroId: '',
        anioInicio: '',
        anioFin: ''
    });

    const cargarLibrosPaginados = useCallback(async (page = 0, filtros = filtrosAplicados) => {
        const data = await libroService.filtrarAvanzado({
            query: filtros.query,
            corrienteId: id,
            subgeneroId: filtros.subgeneroId,
            anioInicio: filtros.anioInicio,
            anioFin: filtros.anioFin,
            page,
            size: TAMANO_PAGINA
        });
        setLibrosPage(data);
        setPaginaActual(data?.number ?? page);
    }, [id, filtrosAplicados]);

    useEffect(() => {
        const cargarDatosPantalla = async () => {
            setCargando(true);
            const filtrosIniciales = { query: '', subgeneroId: '', anioInicio: '', anioFin: '' };

            try {
                const [dataLibros, dataCorrientes, dataSubgeneros] = await Promise.all([
                    libroService.filtrarAvanzado({
                        corrienteId: id,
                        page: 0,
                        size: TAMANO_PAGINA
                    }),
                    corrienteLiterariaService.obtenerTodos(),
                    subgeneroService.obtenerTodos()
                ]);

                setLibrosPage(dataLibros);
                setPaginaActual(0);
                setSubgeneros(Array.isArray(dataSubgeneros) ? dataSubgeneros : (dataSubgeneros?.content || []));

                const corrienteActual = dataCorrientes.find(c => c.id.toString() === id);
                setCorriente(corrienteActual);

                setFiltrosAplicados(filtrosIniciales);
                setQueryText('');
                setSubgeneroFiltro('');
                setAnioInicio('');
                setAnioFin('');
            } catch (error) {
                console.error("Error al cargar la corriente literaria:", error);
            } finally {
                setCargando(false);
            }
        };

        cargarDatosPantalla();
    }, [id]);

    const handleFiltrar = async (e) => {
        e.preventDefault();
        const nuevosFiltros = {
            query: queryText,
            subgeneroId: subgeneroFiltro,
            anioInicio,
            anioFin
        };
        setFiltrosAplicados(nuevosFiltros);
        setCargando(true);
        try {
            await cargarLibrosPaginados(0, nuevosFiltros);
        } finally {
            setCargando(false);
        }
    };

    const handleLimpiar = async () => {
        const filtrosVacios = { query: '', subgeneroId: '', anioInicio: '', anioFin: '' };
        setQueryText('');
        setSubgeneroFiltro('');
        setAnioInicio('');
        setAnioFin('');
        setFiltrosAplicados(filtrosVacios);
        setCargando(true);
        try {
            await cargarLibrosPaginados(0, filtrosVacios);
        } finally {
            setCargando(false);
        }
    };

    const irAPagina = async (nuevaPagina) => {
        setCargando(true);
        try {
            await cargarLibrosPaginados(nuevaPagina, filtrosAplicados);
            document.querySelector('.vista-corriente__cuerpo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } finally {
            setCargando(false);
        }
    };

    if (cargando && !librosPage) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', background: '#fcfaf2', minHeight: '100vh' }}>
                Cargando catálogo...
            </div>
        );
    }

    const libros = librosPage?.content || [];
    const totalElementos = librosPage?.totalElements ?? libros.length;
    const totalPaginas = librosPage?.totalPages ?? 1;
    const imagenCorriente = obtenerImagenCorriente(corriente?.nombre);

    return (
        <div className="vista-corriente">
            <SeccionImagenParallax imagenUrl={imagenCorriente} fullHeight={true} />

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

            <div className="vista-corriente__cuerpo">
                <div className="vista-corriente__barra-superior">
                    <p className="vista-corriente__contador">
                        {totalElementos} {totalElementos === 1 ? 'Título' : 'Títulos'}
                    </p>

                    <button
                        type="button"
                        className="vista-corriente__toggle-filtros"
                        onClick={() => setMostrarFiltros((prev) => !prev)}
                    >
                        {mostrarFiltros ? 'OCULTAR FILTROS ↑' : 'FILTRAR OBRAS ↓'}
                    </button>
                </div>

                <FiltroObrasBar
                    mostrarFiltros={mostrarFiltros}
                    queryText={queryText}
                    onQueryTextChange={setQueryText}
                    subgenero={subgeneroFiltro}
                    onSubgeneroChange={setSubgeneroFiltro}
                    subgeneros={subgeneros}
                    anioInicio={anioInicio}
                    onAnioInicioChange={setAnioInicio}
                    anioFin={anioFin}
                    onAnioFinChange={setAnioFin}
                    onFiltrar={handleFiltrar}
                    onLimpiar={handleLimpiar}
                />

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

                {libros.length === 0 && (
                    <div className="vista-corriente__vacio">
                        No hay obras que coincidan con los criterios seleccionados.
                    </div>
                )}

                {totalPaginas > 1 && (
                    <div className="vista-corriente__paginacion">
                        <button
                            type="button"
                            className="vista-corriente__pag-btn"
                            disabled={paginaActual === 0}
                            onClick={() => irAPagina(paginaActual - 1)}
                        >
                            ← Anterior
                        </button>

                        <span className="vista-corriente__pag-info">
                            Página <strong>{paginaActual + 1}</strong> de <strong>{totalPaginas}</strong>
                        </span>

                        <button
                            type="button"
                            className="vista-corriente__pag-btn"
                            disabled={paginaActual + 1 >= totalPaginas}
                            onClick={() => irAPagina(paginaActual + 1)}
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