import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import libroService from '../../services/libroService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import subgeneroService from '../../services/subgeneroService';
import FiltroObrasBar from '../../components/Filtro/FiltroObrasBar';
import tapaBase from '../../assets/tapaBase.jpg';
import './VistaLibros.css';

import SeccionImagenParallax from '../../components/SeccionImagenParallax/SeccionImagenParallax';
import fotoCatalogoHero from '../../assets/Salas/estanterias2.jpg';

const TAMANO_PAGINA = 10;

const VistaLibros = () => {
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  const [queryText, setQueryText] = useState('');
  const [corrienteFiltro, setCorrienteFiltro] = useState('');
  const [subgeneroFiltro, setSubgeneroFiltro] = useState('');
  const [anioInicio, setAnioInicio] = useState('');
  const [anioFin, setAnioFin] = useState('');

  const [corrientes, setCorrientes] = useState([]);
  const [subgeneros, setSubgeneros] = useState([]);

  const [librosPage, setLibrosPage] = useState(null);
  const [paginaActual, setPaginaActual] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const fetchLibros = async (
    page = 0,
    filtros = {
      query: queryText,
      corrienteId: corrienteFiltro,
      subgeneroId: subgeneroFiltro,
      anioInicio,
      anioFin
    }
  ) => {
    setCargando(true);
    try {
      let data;
      if (libroService.filtrarAvanzado) {
        data = await libroService.filtrarAvanzado({
          query: filtros.query,
          corrienteId: filtros.corrienteId,
          subgeneroId: filtros.subgeneroId,
          anioInicio: filtros.anioInicio,
          anioFin: filtros.anioFin,
          page,
          size: TAMANO_PAGINA
        });
      } else {
        data = await libroService.obtenerTodos(page, TAMANO_PAGINA);
      }
      setLibrosPage(data);
      setPaginaActual(data?.number ?? page);
      setError(null);
    } catch (err) {
      console.error('Error al cargar libros:', err);
      setError('No se pudieron cargar los libros del catálogo.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const cargarCatalogosYLibros = async () => {
      try {
        const [dataCorrientes, dataSubgeneros] = await Promise.all([
          corrienteLiterariaService.obtenerTodos(),
          subgeneroService.obtenerTodos()
        ]);
        setCorrientes(
          Array.isArray(dataCorrientes) ? dataCorrientes : (dataCorrientes?.content || [])
        );
        setSubgeneros(
          Array.isArray(dataSubgeneros) ? dataSubgeneros : (dataSubgeneros?.content || [])
        );
      } catch (err) {
        console.error('Error al cargar corrientes/subgéneros:', err);
      }
    };

    cargarCatalogosYLibros();
    fetchLibros(0, {
      query: '',
      corrienteId: '',
      subgeneroId: '',
      anioInicio: '',
      anioFin: ''
    });
  }, []);

  const handleFiltrar = (e) => {
    e.preventDefault();
    fetchLibros(0, {
      query: queryText,
      corrienteId: corrienteFiltro,
      subgeneroId: subgeneroFiltro,
      anioInicio,
      anioFin
    });
  };

  const handleLimpiar = () => {
    setQueryText('');
    setCorrienteFiltro('');
    setSubgeneroFiltro('');
    setAnioInicio('');
    setAnioFin('');
    fetchLibros(0, {
      query: '',
      corrienteId: '',
      subgeneroId: '',
      anioInicio: '',
      anioFin: ''
    });
  };

  const listaLibros = librosPage?.content || (Array.isArray(librosPage) ? librosPage : []);
  const totalPaginas = librosPage?.totalPages || 1;

  const hayFiltrosActivos =
    queryText.trim() !== '' ||
    corrienteFiltro !== '' ||
    subgeneroFiltro !== '' ||
    anioInicio !== '' ||
    anioFin !== '';

  return (
    <div className="vista-libros">
      <SeccionImagenParallax
        imagenUrl={fotoCatalogoHero}
        subtitulo="acervo bibliográfico"
        alt="Catálogo de Obras - Infinita Deriva"
        fullHeight={true}
      />

      <div className="vista-libros__contenedor">
        <div className="vista-libros__encabezado">
          <h2 className="vista-libros__titulo">Catálogo de Obras</h2>
          <p className="vista-libros__subtitulo">
            Explorá nuestra colección académica y literaria
          </p>

          <button
            type="button"
            className="vista-libros__toggle-filtros"
            onClick={() => setMostrarFiltros(!mostrarFiltros)}
          >
            <span>{mostrarFiltros ? 'Ocultar Filtros' : 'Filtrar Obras'}</span>
            <span
              className={`vista-libros__flecha ${
                mostrarFiltros ? 'vista-libros__flecha--abierta' : ''
              }`}
            >
              ↓
            </span>
            {hayFiltrosActivos && !mostrarFiltros && (
              <span
                className="vista-libros__indicador-filtro"
                title="Filtros activos"
              />
            )}
          </button>
        </div>

        <FiltroObrasBar
          mostrarFiltros={mostrarFiltros}
          queryText={queryText}
          onQueryTextChange={setQueryText}
          corriente={corrienteFiltro}
          onCorrienteChange={setCorrienteFiltro}
          corrientes={corrientes}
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

        {cargando ? (
          <div className="vista-libros__estado vista-libros__estado--cargando">
            Cargando acervo bibliográfico...
          </div>
        ) : error ? (
          <div className="vista-libros__estado vista-libros__estado--error">
            {error}
          </div>
        ) : (
          <>
            <div className="catalogo-libros-grid">
              {listaLibros.length > 0 ? (
                listaLibros.map((libro) => {
                  const anioMostrado = libro.anioPublicacion || libro.ano || '2024';

                  return (
                    <Link
                      key={libro.id}
                      to={`/libro/${libro.id}`}
                      className="vista-libros__card-link"
                    >
                      <div
                        className="vista-libros__tapa"
                        style={{ backgroundImage: `url(${tapaBase})` }}
                      >
                        <div className="vista-libros__lomo" />

                        <div className="vista-libros__tapa-superior">
                          <span className="vista-libros__volumen">
                            Infinita Deriva · Vol. {libro.id}
                          </span>
                        </div>

                        <div className="vista-libros__espaciador" />

                        <div className="vista-libros__tapa-inferior">
                          <span className="vista-libros__edicion">
                            Edición Crítica
                          </span>
                        </div>
                      </div>

                      <div className="vista-libros__meta">
                        <span className="vista-libros__autor">{libro.autor}</span>
                        <h3 className="libro-titulo">{libro.titulo}</h3>
                        <span className="vista-libros__detalle">
                          {anioMostrado} · {libro.corrienteNombre || 'Desconocida'}
                        </span>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <p className="vista-libros__vacio">
                  No se encontraron obras que coincidan con los criterios ingresados.
                </p>
              )}
            </div>

            {totalPaginas > 1 && (
              <div className="vista-libros__paginacion">
                <button
                  type="button"
                  disabled={paginaActual === 0}
                  onClick={() => fetchLibros(paginaActual - 1)}
                  className="vista-libros__pag-btn"
                >
                  ← Anterior
                </button>

                <span className="vista-libros__pag-info">
                  Página <strong>{paginaActual + 1}</strong> de{' '}
                  <strong>{totalPaginas}</strong>
                </span>

                <button
                  type="button"
                  disabled={paginaActual + 1 >= totalPaginas}
                  onClick={() => fetchLibros(paginaActual + 1)}
                  className="vista-libros__pag-btn"
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default VistaLibros;