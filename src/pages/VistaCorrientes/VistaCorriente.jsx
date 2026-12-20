import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import libroService from '../../services/libroService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import LibroCard from '../../components/LibroCard/LibroCard';
import SeccionImagenParallax from '../../components/SeccionImagenParallax/SeccionImagenParallax';
import FiltroObrasBar, { filtrarObras } from '../../components/FiltroObrasBar';
import { obtenerImagenCorriente } from '../../data/imagenesCorrientes';
import './VistaCorriente.css';

const VistaCorriente = () => {
    const { id } = useParams();

    const [libros, setLibros] = useState([]);
    const [corriente, setCorriente] = useState(null);
    const [cargando, setCargando] = useState(true);

    const [mostrarFiltros, setMostrarFiltros] = useState(false);
    const [queryText, setQueryText] = useState('');
    const [anioInicio, setAnioInicio] = useState('');
    const [anioFin, setAnioFin] = useState('');
    const [filtrosAplicados, setFiltrosAplicados] = useState({
        query: '',
        desde: '',
        hasta: ''
    });

    useEffect(() => {
        const cargarDatosPantalla = async () => {
            setCargando(true);
            try {
                const [dataLibros, dataCorrientes] = await Promise.all([
                    libroService.getLibrosPorCorriente(id),
                    corrienteLiterariaService.obtenerTodos()
                ]);

                setLibros(dataLibros);

                const corrienteActual = dataCorrientes.find(c => c.id.toString() === id);
                setCorriente(corrienteActual);
            } catch (error) {
                console.error("Error al cargar la corriente literaria:", error);
            } finally {
                setCargando(false);
            }
        };

        cargarDatosPantalla();
        setFiltrosAplicados({ query: '', desde: '', hasta: '' });
        setQueryText('');
        setAnioInicio('');
        setAnioFin('');
    }, [id]);

    const librosFiltrados = useMemo(
        () => filtrarObras(libros, filtrosAplicados),
        [libros, filtrosAplicados]
    );

    const handleFiltrar = (e) => {
        e.preventDefault();
        setFiltrosAplicados({
            query: queryText,
            desde: anioInicio,
            hasta: anioFin
        });
    };

    const handleLimpiar = () => {
        setQueryText('');
        setAnioInicio('');
        setAnioFin('');
        setFiltrosAplicados({ query: '', desde: '', hasta: '' });
    };

    if (cargando) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', background: '#fcfaf2', minHeight: '100vh' }}>
                Cargando catálogo...
            </div>
        );
    }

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
                        {librosFiltrados.length}{' '}
                        {librosFiltrados.length === 1 ? 'Título' : 'Títulos'}
                        {librosFiltrados.length !== libros.length && ` de ${libros.length}`}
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
                    anioInicio={anioInicio}
                    onAnioInicioChange={setAnioInicio}
                    anioFin={anioFin}
                    onAnioFinChange={setAnioFin}
                    onFiltrar={handleFiltrar}
                    onLimpiar={handleLimpiar}
                />

                <div className="vista-corriente__grid">
                    {librosFiltrados.map((libro) => (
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

                {librosFiltrados.length === 0 && (
                    <div className="vista-corriente__vacio">
                        {libros.length === 0
                            ? 'No hay obras registradas en esta corriente por el momento.'
                            : 'No hay obras que coincidan con los filtros aplicados.'}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VistaCorriente;