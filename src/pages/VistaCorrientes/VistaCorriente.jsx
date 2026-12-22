import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import libroService from '../../services/libroService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import subgeneroService from '../../services/subgeneroService';
import LibroCard from '../../components/LibroCard/LibroCard';
import SeccionImagenParallax from '../../components/SeccionImagenParallax/SeccionImagenParallax';
import FiltroObrasBar, { filtrarObras } from '../../components/Filtro/FiltroObrasBar';
import { obtenerImagenCorriente } from '../../data/imagenesCorrientes';
import './VistaCorriente.css';

const VistaCorriente = () => {
    const { id } = useParams();

    const [libros, setLibros] = useState([]);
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
        subgenero: '',
        desde: '',
        hasta: ''
    });

    useEffect(() => {
        const cargarDatosPantalla = async () => {
            setCargando(true);
            try {
               
                const [dataLibros, dataCorrientes, dataSubgeneros] = await Promise.all([
                    libroService.getLibrosPorCorriente(id),
                    corrienteLiterariaService.obtenerTodos(),
                    subgeneroService.obtenerTodos()
                ]);

                console.log('DATA LIBROS[0]:', dataLibros?.[0]);
                console.log('DATA SUBGENEROS[0]:', dataSubgeneros?.[0]);

                setLibros(dataLibros);
                setSubgeneros(dataSubgeneros);

                const corrienteActual = dataCorrientes.find(c => c.id.toString() === id);
                setCorriente(corrienteActual);
            } catch (error) {
                console.error("Error al cargar la corriente literaria:", error);
            } finally {
                setCargando(false);
            }
        };

        cargarDatosPantalla();
        setFiltrosAplicados({ query: '', subgenero: '', desde: '', hasta: '' });
        setQueryText('');
        setSubgeneroFiltro('');
        setAnioInicio('');
        setAnioFin('');
    }, [id]);

    const librosFiltrados = useMemo(() => {
    console.log('FILTRO APLICADO:', filtrosAplicados, 'LIBRO[0]:', libros?.[0]);
    return filtrarObras(libros, filtrosAplicados, subgeneros);
}, [libros, filtrosAplicados, subgeneros]);

    const handleFiltrar = (e) => {
        e.preventDefault();
        setFiltrosAplicados({
            query: queryText,
            subgenero: subgeneroFiltro,
            desde: anioInicio,
            hasta: anioFin
        });
    };

    const handleLimpiar = () => {
        setQueryText('');
        setSubgeneroFiltro('');
        setAnioInicio('');
        setAnioFin('');
        setFiltrosAplicados({ query: '', subgenero: '', desde: '', hasta: '' });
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