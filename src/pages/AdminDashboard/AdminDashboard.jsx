import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import libroService from '../../services/libroService';
import { listarUsuarios } from '../../services/usuarioService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import {
  listarTodasLasOrdenes,
  aprobarOrden,
  rechazarOrden,
} from '../../services/ordenService';
import FormularioLibro from '../../components/FormularioLibro';
import './AdminDashboard.css';

const formatearRoles = (roles) => {
  if (!Array.isArray(roles) || roles.length === 0) return "USER";
  return roles
    .map((r) => {
      if (typeof r === "string") {
        const match = r.match(/roleName=([A-Z0-9_]+)/i);
        return match ? match[1] : r;
      }
      return r?.roleName || r?.name || String(r);
    })
    .join(", ");
};

const PanelAdmin = () => {
  const navigate = useNavigate();

  const [vistaActiva, setVistaActiva] = useState('obras'); // 'obras' | 'ordenes' | 'usuarios'

  // Estado de Obras
  const [libros, setLibros] = useState([]);
  const [corrientes, setCorrientes] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [anioInicio, setAnioInicio] = useState('');
  const [anioFin, setAnioFin] = useState('');
  const [corrienteFiltro, setCorrienteFiltro] = useState('');

  const [paginaActual, setPaginaActual] = useState(0);
  const elementosPorPagina = 6;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [libroEditar, setLibroEditar] = useState(null);

  // Estado de Órdenes (paginado + filtro por estado)
  const [ordenes, setOrdenes] = useState([]);
  const [cargandoOrdenes, setCargandoOrdenes] = useState(false);
  const [accionandoOrdenId, setAccionandoOrdenId] = useState(null);
  const [mensajeOrden, setMensajeOrden] = useState('');
  const [estadoOrdenFiltro, setEstadoOrdenFiltro] = useState('PENDIENTE'); // 'PENDIENTE' | 'TODAS' | 'APROBADA' | 'RECHAZADA'
  const [paginaOrdenes, setPaginaOrdenes] = useState(0);
  const [totalPaginasOrdenes, setTotalPaginasOrdenes] = useState(1);
  const [totalElementosOrdenes, setTotalElementosOrdenes] = useState(0);
  const tamanioPaginaOrdenes = 10;

  // Estado de Usuarios (paginado)
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);
  const [mensajeUsuario, setMensajeUsuario] = useState('');
  const [paginaUsuarios, setPaginaUsuarios] = useState(0);
  const [totalPaginasUsuarios, setTotalPaginasUsuarios] = useState(1);
  const [totalElementosUsuarios, setTotalElementosUsuarios] = useState(0);
  const tamanioPaginaUsuarios = 10;

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const [dataLibros, dataCorrientes] = await Promise.all([
        libroService.obtenerTodos ? libroService.obtenerTodos(0, 1000, 'titulo') : Promise.resolve([]),
        corrienteLiterariaService.obtenerTodos()
      ]);

      const listaLibros = dataLibros?.content || (Array.isArray(dataLibros) ? dataLibros : []);
      setLibros(listaLibros);
      setCorrientes(Array.isArray(dataCorrientes) ? dataCorrientes : (dataCorrientes?.content || []));
    } catch (error) {
      console.error("Error al cargar datos del panel:", error);
    } finally {
      setCargando(false);
    }
  };

  const cargarOrdenes = async (pagina = paginaOrdenes, estado = estadoOrdenFiltro) => {
    setCargandoOrdenes(true);
    setMensajeOrden('');
    try {
      const data = await listarTodasLasOrdenes({
        page: pagina,
        size: tamanioPaginaOrdenes,
        estado,
      });
      const contenido = data?.content || (Array.isArray(data) ? data : []);
      setOrdenes(contenido);
      setTotalPaginasOrdenes(data?.totalPages || 1);
      setTotalElementosOrdenes(data?.totalElements ?? contenido.length);
      setPaginaOrdenes(data?.number ?? pagina);
    } catch (error) {
      console.error('Error al cargar órdenes:', error);
      setMensajeOrden(
        error?.response?.data?.message || 'No se pudieron cargar las órdenes.'
      );
    } finally {
      setCargandoOrdenes(false);
    }
  };

  const cargarUsuarios = async (pagina = paginaUsuarios) => {
    setCargandoUsuarios(true);
    setMensajeUsuario('');
    try {
      const data = await listarUsuarios({ page: pagina, size: tamanioPaginaUsuarios });
      const contenido = data?.content || (Array.isArray(data) ? data : []);
      setUsuarios(contenido);
      setTotalPaginasUsuarios(data?.totalPages || 1);
      setTotalElementosUsuarios(data?.totalElements ?? contenido.length);
      setPaginaUsuarios(data?.number ?? pagina);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      setMensajeUsuario(
        error?.response?.data?.message || 'No se pudieron cargar los usuarios.'
      );
    } finally {
      setCargandoUsuarios(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (vistaActiva === 'ordenes') {
      cargarOrdenes(paginaOrdenes, estadoOrdenFiltro);
    }
  }, [vistaActiva, paginaOrdenes, estadoOrdenFiltro]);

  useEffect(() => {
    if (vistaActiva === 'usuarios') {
      cargarUsuarios(paginaUsuarios);
    }
  }, [vistaActiva, paginaUsuarios]);

  const handleAprobarOrden = async (ordenId) => {
    setAccionandoOrdenId(ordenId);
    setMensajeOrden('');
    try {
      await aprobarOrden(ordenId);
      await cargarOrdenes(paginaOrdenes, estadoOrdenFiltro);
    } catch (error) {
      console.error("Error al aprobar orden:", error);
      setMensajeOrden(
        error?.response?.data?.message || "No se pudo aprobar la orden."
      );
    } finally {
      setAccionandoOrdenId(null);
    }
  };

  const handleRechazarOrden = async (ordenId) => {
    setAccionandoOrdenId(ordenId);
    setMensajeOrden('');
    try {
      await rechazarOrden(ordenId);
      await cargarOrdenes(paginaOrdenes, estadoOrdenFiltro);
    } catch (error) {
      console.error("Error al rechazar orden:", error);
      setMensajeOrden(
        error?.response?.data?.message || "No se pudo rechazar la orden."
      );
    } finally {
      setAccionandoOrdenId(null);
    }
  };

  const handleAbrirModalCrear = () => {
    setLibroEditar(null);
    setIsModalOpen(true);
  };

  const handleAbrirModalEditar = (libro) => {
    setLibroEditar(libro);
    setIsModalOpen(true);
  };

  const handleEliminarLibro = async (id) => {
    if (window.confirm("¿Está seguro de remover esta obra del registro de archivo?")) {
      try {
        await libroService.eliminar(id);
        cargarDatos();
      } catch (err) {
        console.error("Error al eliminar libro:", err);
      }
    }
  };

  const handleFiltrar = (e) => {
    e.preventDefault();
    setPaginaActual(0);
  };

  const handleLimpiar = () => {
    setQueryText('');
    setAnioInicio('');
    setAnioFin('');
    setCorrienteFiltro('');
    setPaginaActual(0);
  };

  // Filtrado de libros
  const librosFiltrados = libros.filter(libro => {
    const cumpleTexto = queryText.trim() === '' ||
      libro.titulo?.toLowerCase().includes(queryText.toLowerCase()) ||
      libro.autor?.toLowerCase().includes(queryText.toLowerCase());

    const anio = parseInt(libro.anioPublicacion || libro.ano || 0);
    const cumpleAnioInicio = anioInicio === '' || anio >= parseInt(anioInicio);
    const cumpleAnioFin = anioFin === '' || anio <= parseInt(anioFin);

    const cumpleCorriente = corrienteFiltro === '' ||
      libro.corrienteId?.toString() === corrienteFiltro ||
      libro.corrienteLiterariaId?.toString() === corrienteFiltro ||
      libro.corrienteNombre === corrientes.find(c => c.id.toString() === corrienteFiltro)?.nombre;

    return cumpleTexto && cumpleAnioInicio && cumpleAnioFin && cumpleCorriente;
  });

  // Paginación de libros
  const totalPaginas = Math.ceil(librosFiltrados.length / elementosPorPagina) || 1;

  useEffect(() => {
    if (paginaActual >= totalPaginas) {
      setPaginaActual(0);
    }
  }, [totalPaginas, paginaActual]);

  const indiceInicio = paginaActual * elementosPorPagina;
  const librosPaginados = librosFiltrados.slice(indiceInicio, indiceInicio + elementosPorPagina);

  const hayFiltrosActivos = queryText.trim() !== '' || anioInicio !== '' || anioFin !== '' || corrienteFiltro !== '';

  return (
    <div className="panel-admin-container">

      <div className="panel-admin-hero">
        <div className="panel-admin-hero-inner">
          <div>
            <p className="panel-admin-eyebrow">ARCHIVO CENTRAL DE ACERVO</p>
            <h1 className="panel-admin-title">Panel de Control</h1>
          </div>

          {vistaActiva === 'obras' && (
            <button onClick={handleAbrirModalCrear} className="btn-registrar-obra">
              + Incorporar Nueva Obra
            </button>
          )}
        </div>
      </div>

      <div className="panel-admin-content">

        {/* SELECTOR DE PESTAÑAS */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '30px',
          paddingBottom: '15px',
          borderBottom: '1px solid #e5dec9',
          fontFamily: 'system-ui, sans-serif',
          flexWrap: 'wrap'
        }}>
          <button
            type="button"
            onClick={() => setVistaActiva('obras')}
            style={{
              padding: '10px 20px',
              borderRadius: '2px',
              border: '1px solid #2c1810',
              backgroundColor: vistaActiva === 'obras' ? '#2c1810' : 'transparent',
              color: vistaActiva === 'obras' ? '#fcfaf2' : '#2c1810',
              fontSize: '0.75rem',
              fontWeight: '700',
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Obras
          </button>

          <button
            type="button"
            onClick={() => setVistaActiva('ordenes')}
            style={{
              padding: '10px 20px',
              borderRadius: '2px',
              border: '1px solid #2c1810',
              backgroundColor: vistaActiva === 'ordenes' ? '#2c1810' : 'transparent',
              color: vistaActiva === 'ordenes' ? '#fcfaf2' : '#2c1810',
              fontSize: '0.75rem',
              fontWeight: '700',
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Órdenes
          </button>

          <button
            type="button"
            onClick={() => setVistaActiva('usuarios')}
            style={{
              padding: '10px 20px',
              borderRadius: '2px',
              border: '1px solid #2c1810',
              backgroundColor: vistaActiva === 'usuarios' ? '#2c1810' : 'transparent',
              color: vistaActiva === 'usuarios' ? '#fcfaf2' : '#2c1810',
              fontSize: '0.75rem',
              fontWeight: '700',
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Usuarios
          </button>
        </div>

        {/* VISTA 1: OBRAS */}
        {vistaActiva === 'obras' && (
          <>
            <div className="panel-admin-filter-toggle-container">
              <button
                onClick={() => setMostrarFiltros(!mostrarFiltros)}
                className="btn-toggle-filtros"
              >
                <span>{mostrarFiltros ? 'Ocultar Filtros' : 'Filtrar Obras'}</span>
                <span className={`filter-arrow ${mostrarFiltros ? 'rotated' : ''}`}>
                  ↓
                </span>
                {hayFiltrosActivos && !mostrarFiltros && (
                  <span className="filter-active-dot" title="Filtros activos" />
                )}
              </button>
            </div>

            {mostrarFiltros && (
              <form onSubmit={handleFiltrar} className="panel-admin-filter-form">

                <div className="filter-field-group search">
                  <label className="filter-field-label">Buscar por Título o Autor</label>
                  <input
                    type="text"
                    placeholder="Ej: Dostoievski, El Aleph..."
                    value={queryText}
                    onChange={(e) => { setQueryText(e.target.value); setPaginaActual(0); }}
                    className="filter-input-classic"
                  />
                </div>

                <div className="filter-field-group select">
                  <label className="filter-field-label">Corriente Literaria</label>
                  <select
                    value={corrienteFiltro}
                    onChange={(e) => { setCorrienteFiltro(e.target.value); setPaginaActual(0); }}
                    className="filter-select-classic"
                  >
                    <option value="">Todas las Corrientes</option>
                    {corrientes.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="filter-field-group year">
                  <label className="filter-field-label">Año Desde</label>
                  <input
                    type="number"
                    placeholder="Ej: 1900"
                    value={anioInicio}
                    onChange={(e) => { setAnioInicio(e.target.value); setPaginaActual(0); }}
                    className="filter-input-classic"
                  />
                </div>

                <div className="filter-field-group year">
                  <label className="filter-field-label">Año Hasta</label>
                  <input
                    type="number"
                    placeholder="Ej: 2000"
                    value={anioFin}
                    onChange={(e) => { setAnioFin(e.target.value); setPaginaActual(0); }}
                    className="filter-input-classic"
                  />
                </div>

                <div className="filter-actions-group">
                  <button
                    type="button"
                    onClick={handleLimpiar}
                    className="btn-filter-limpiar"
                  >
                    Limpiar
                  </button>
                </div>
              </form>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
              <span className="panel-admin-counter">
                Mostrando registros en inventario: <strong>{librosFiltrados.length}</strong> (Página {paginaActual + 1} de {totalPaginas})
              </span>
            </div>

            {cargando ? (
              <div className="panel-admin-empty">Consultando registros del archivo central...</div>
            ) : (
              <div className="fichero-table-container">
                <table className="fichero-table">
                  <thead>
                    <tr>
                      <th>Ref.</th>
                      <th>Obra</th>
                      <th>Autor</th>
                      <th>Corriente Literaria</th>
                      <th>Ejemplares</th>
                      <th style={{ textAlign: 'right' }}>Gestión</th>
                    </tr>
                  </thead>
                  <tbody>
                    {librosPaginados.length > 0 ? (
                      librosPaginados.map((libro) => (
                        <tr key={libro.id}>
                          <td className="fichero-table-ref">#{libro.id}</td>
                          <td>
                            <div className="fichero-table-titulo">{libro.titulo}</div>
                          </td>
                          <td>
                            <div className="fichero-table-autor">{libro.autor}</div>
                          </td>
                          <td>
                            <span className="fichero-badge">{libro.corrienteNombre || 'LITERATURA'}</span>
                          </td>
                          <td>{libro.ejemplares !== undefined ? `${libro.ejemplares} disp.` : '-'}</td>
                          <td>
                            <div className="fichero-table-actions">
                              <button onClick={() => navigate(`/admin/analisis/${libro.id}`)} className="btn-fichero btn-fichero-analisis">
                                Análisis
                              </button>
                              <button onClick={() => handleAbrirModalEditar(libro)} className="btn-fichero btn-fichero-editar">
                                Modificar
                              </button>
                              <button onClick={() => handleEliminarLibro(libro.id)} className="btn-fichero btn-fichero-eliminar">
                                Retirar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#70695d', fontStyle: 'italic' }}>
                          No se encontraron registros bibliográficos que coincidan con los filtros seleccionados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {totalPaginas > 1 && (
              <div style={{
                marginTop: '40px',
                paddingTop: '20px',
                borderTop: '1px solid #e5dec9',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '20px',
                fontFamily: 'system-ui, sans-serif'
              }}>
                <button
                  disabled={paginaActual === 0}
                  onClick={() => setPaginaActual(prev => Math.max(0, prev - 1))}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: 'transparent',
                    color: paginaActual === 0 ? '#b5ab9a' : '#2c1810',
                    border: '1px solid ' + (paginaActual === 0 ? '#b5ab9a' : '#2c1810'),
                    borderRadius: '2px',
                    cursor: paginaActual === 0 ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}
                >
                  ← Anterior
                </button>

                <span style={{ fontSize: '0.85rem', color: '#544f46', fontWeight: '500' }}>
                  Página <strong>{paginaActual + 1}</strong> de <strong>{totalPaginas}</strong>
                </span>

                <button
                  disabled={paginaActual + 1 >= totalPaginas}
                  onClick={() => setPaginaActual(prev => Math.min(totalPaginas - 1, prev + 1))}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: 'transparent',
                    color: (paginaActual + 1 >= totalPaginas) ? '#b5ab9a' : '#2c1810',
                    border: '1px solid ' + ((paginaActual + 1 >= totalPaginas) ? '#b5ab9a' : '#2c1810'),
                    borderRadius: '2px',
                    cursor: (paginaActual + 1 >= totalPaginas) ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}

        {/* VISTA 2: ÓRDENES */}
        {vistaActiva === 'ordenes' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <label
                  htmlFor="filtro-estado-orden"
                  style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', color: '#2c1810' }}
                >
                  Estado:
                </label>
                <select
                  id="filtro-estado-orden"
                  value={estadoOrdenFiltro}
                  onChange={(e) => {
                    setEstadoOrdenFiltro(e.target.value);
                    setPaginaOrdenes(0);
                  }}
                  className="filter-select-classic"
                  style={{ width: 'auto', minWidth: '170px' }}
                >
                  <option value="PENDIENTE">Pendientes</option>
                  <option value="TODAS">Todas</option>
                  <option value="APROBADA">Aprobadas</option>
                  <option value="RECHAZADA">Rechazadas</option>
                </select>

                <span className="panel-admin-counter">
                  Solicitudes ({estadoOrdenFiltro.toLowerCase()}): <strong>{totalElementosOrdenes}</strong> (Página {paginaOrdenes + 1} de {totalPaginasOrdenes})
                </span>
              </div>

              <button
                type="button"
                onClick={() => cargarOrdenes(paginaOrdenes, estadoOrdenFiltro)}
                className="btn-filter-limpiar"
              >
                Actualizar Órdenes
              </button>
            </div>

            {mensajeOrden && (
              <div style={{
                marginBottom: '20px',
                padding: '12px 16px',
                border: '1px solid #a93226',
                backgroundColor: '#fdf2f2',
                color: '#a93226',
                fontFamily: 'system-ui, sans-serif',
                fontSize: '0.85rem'
              }}>
                {mensajeOrden}
              </div>
            )}

            {cargandoOrdenes ? (
              <div className="panel-admin-empty">Consultando solicitudes de lectura...</div>
            ) : (
              <div className="fichero-table-container">
                <table className="fichero-table">
                  <thead>
                    <tr>
                      <th>Orden</th>
                      <th>Usuario</th>
                      <th>Obra</th>
                      <th>Estado</th>
                      <th style={{ textAlign: 'right' }}>Gestión</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenes.length > 0 ? (
                      ordenes.map((orden) => {
                        const estaPendiente = orden.estado === 'PENDIENTE';
                        const estaOcupada = accionandoOrdenId === orden.id;

                        return (
                          <tr key={orden.id}>
                            <td className="fichero-table-ref">#{orden.id}</td>
                            <td>{orden.usuario || '-'}</td>
                            <td>
                              <div className="fichero-table-titulo">
                                {orden.tituloLibro || `Libro #${orden.libroId ?? '-'}`}
                              </div>
                            </td>
                            <td>
                              <span className="fichero-badge">{orden.estado}</span>
                            </td>
                            <td>
                              <div className="fichero-table-actions">
                                {estaPendiente ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={estaOcupada}
                                      onClick={() => handleAprobarOrden(orden.id)}
                                      className="btn-fichero btn-fichero-analisis"
                                      style={{ opacity: estaOcupada ? 0.5 : 1 }}
                                    >
                                      {estaOcupada ? 'Procesando...' : 'Aprobar'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={estaOcupada}
                                      onClick={() => handleRechazarOrden(orden.id)}
                                      className="btn-fichero btn-fichero-eliminar"
                                      style={{ opacity: estaOcupada ? 0.5 : 1 }}
                                    >
                                      Rechazar
                                    </button>
                                  </>
                                ) : (
                                  <span style={{ fontSize: '0.75rem', color: '#70695d', fontStyle: 'italic' }}>
                                    Resuelta
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#70695d', fontStyle: 'italic' }}>
                          No hay órdenes para el filtro seleccionado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {totalPaginasOrdenes > 1 && (
              <div style={{
                marginTop: '40px',
                paddingTop: '20px',
                borderTop: '1px solid #e5dec9',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '20px',
                fontFamily: 'system-ui, sans-serif'
              }}>
                <button
                  disabled={paginaOrdenes === 0}
                  onClick={() => setPaginaOrdenes(prev => Math.max(0, prev - 1))}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: 'transparent',
                    color: paginaOrdenes === 0 ? '#b5ab9a' : '#2c1810',
                    border: '1px solid ' + (paginaOrdenes === 0 ? '#b5ab9a' : '#2c1810'),
                    borderRadius: '2px',
                    cursor: paginaOrdenes === 0 ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}
                >
                  ← Anterior
                </button>

                <span style={{ fontSize: '0.85rem', color: '#544f46', fontWeight: '500' }}>
                  Página <strong>{paginaOrdenes + 1}</strong> de <strong>{totalPaginasOrdenes}</strong>
                </span>

                <button
                  disabled={paginaOrdenes + 1 >= totalPaginasOrdenes}
                  onClick={() => setPaginaOrdenes(prev => Math.min(totalPaginasOrdenes - 1, prev + 1))}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: 'transparent',
                    color: (paginaOrdenes + 1 >= totalPaginasOrdenes) ? '#b5ab9a' : '#2c1810',
                    border: '1px solid ' + ((paginaOrdenes + 1 >= totalPaginasOrdenes) ? '#b5ab9a' : '#2c1810'),
                    borderRadius: '2px',
                    cursor: (paginaOrdenes + 1 >= totalPaginasOrdenes) ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}

        {/* VISTA 3: USUARIOS */}
        {vistaActiva === "usuarios" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <span className="panel-admin-counter">
                Usuarios registrados: <strong>{totalElementosUsuarios}</strong> (Página{" "}
                {paginaUsuarios + 1} de {totalPaginasUsuarios})
              </span>
              <button
                type="button"
                onClick={() => cargarUsuarios(paginaUsuarios)}
                className="btn-filter-limpiar"
              >
                Actualizar Usuarios
              </button>
            </div>

            {mensajeUsuario && (
              <div
                style={{
                  marginBottom: "20px",
                  padding: "12px 16px",
                  border: "1px solid #a93226",
                  backgroundColor: "#fdf2f2",
                  color: "#a93226",
                  fontFamily: "system-ui, sans-serif",
                  fontSize: "0.85rem",
                }}
              >
                {mensajeUsuario}
              </div>
            )}

            {cargandoUsuarios ? (
              <div className="panel-admin-empty">
                Consultando padrón de usuarios...
              </div>
            ) : (
              <div className="fichero-table-container">
                <table className="fichero-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Usuario</th>
                      <th>Email</th>
                      <th>Rol</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.length > 0 ? (
                      usuarios.map((u) => (
                        <tr key={u.id}>
                          <td className="fichero-table-ref">#{u.id}</td>
                          <td>{u.username}</td>
                          <td>{u.email || "-"}</td>
                          <td>
                            <span className="fichero-badge">
                              {formatearRoles(u.roles)}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          style={{
                            textAlign: "center",
                            padding: "40px",
                            color: "#70695d",
                            fontStyle: "italic",
                          }}
                        >
                          No hay usuarios registrados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {totalPaginasUsuarios > 1 && (
              <div
                style={{
                  marginTop: "40px",
                  paddingTop: "20px",
                  borderTop: "1px solid #e5dec9",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "20px",
                  fontFamily: "system-ui, sans-serif",
                }}
              >
                <button
                  disabled={paginaUsuarios === 0}
                  onClick={() => setPaginaUsuarios((prev) => Math.max(0, prev - 1))}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "transparent",
                    color: paginaUsuarios === 0 ? "#b5ab9a" : "#2c1810",
                    border:
                      "1px solid " + (paginaUsuarios === 0 ? "#b5ab9a" : "#2c1810"),
                    borderRadius: "2px",
                    cursor: paginaUsuarios === 0 ? "not-allowed" : "pointer",
                    fontWeight: "600",
                    fontSize: "0.8rem",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  ← Anterior
                </button>

                <span style={{ fontSize: "0.85rem", color: "#544f46", fontWeight: "500" }}>
                  Página <strong>{paginaUsuarios + 1}</strong> de{" "}
                  <strong>{totalPaginasUsuarios}</strong>
                </span>

                <button
                  disabled={paginaUsuarios + 1 >= totalPaginasUsuarios}
                  onClick={() =>
                    setPaginaUsuarios((prev) =>
                      Math.min(totalPaginasUsuarios - 1, prev + 1)
                    )
                  }
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "transparent",
                    color:
                      paginaUsuarios + 1 >= totalPaginasUsuarios ? "#b5ab9a" : "#2c1810",
                    border:
                      "1px solid " +
                      (paginaUsuarios + 1 >= totalPaginasUsuarios
                        ? "#b5ab9a"
                        : "#2c1810"),
                    borderRadius: "2px",
                    cursor:
                      paginaUsuarios + 1 >= totalPaginasUsuarios
                        ? "not-allowed"
                        : "pointer",
                    fontWeight: "600",
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}

      </div>

      {/* MODAL / FICHA DE CATALOGACIÓN */}
      {isModalOpen && (
        <FormularioLibro
          cerrarModal={() => { setIsModalOpen(false); setLibroEditar(null); }}
          refrescarLista={cargarDatos}
          libroAEditar={libroEditar}
        />
      )}

    </div>
  );
};

export default PanelAdmin;