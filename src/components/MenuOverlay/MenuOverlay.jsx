import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import libroService from '../../services/libroService';
import './MenuOverlay.css';

// Caché en memoria a nivel de módulo para sobrevivir cierres/aperturas del menú
const librosCache = new Map();
const inflightRequests = new Map();

function MenuOverlay({ isOpen, onClose }) {
  const [movimientosData, setMovimientosData] = useState([]);
  const [movimientoActivo, setMovimientoActivo] = useState(null);
  const [cargando, setCargando] = useState(true);

  const hoverTimeoutRef = useRef(null);
  const movimientosRef = useRef([]);

  useEffect(() => {
    movimientosRef.current = movimientosData;
  }, [movimientosData]);

  const obtenerLibrosConCache = useCallback(async (corrienteId) => {
    if (librosCache.has(corrienteId)) {
      return librosCache.get(corrienteId);
    }

    if (inflightRequests.has(corrienteId)) {
      return inflightRequests.get(corrienteId);
    }

    const requestPromise = libroService
      .getLibrosPorCorriente(corrienteId)
      .then((libros) => {
        const normalizados = Array.isArray(libros) ? libros : [];
        librosCache.set(corrienteId, normalizados);
        return normalizados;
      })
      .finally(() => {
        inflightRequests.delete(corrienteId);
      });

    inflightRequests.set(corrienteId, requestPromise);
    return requestPromise;
  }, []);

  const cargarLibrosPrevisualizacion = useCallback(
    async (mov) => {
      if (!mov) return;

      const cached = librosCache.get(mov.id);
      const movConCache = cached ? { ...mov, libros: cached } : mov;
      setMovimientoActivo(movConCache);

      if (cached || Array.isArray(mov.libros)) {
        if (Array.isArray(mov.libros) && !cached) {
          librosCache.set(mov.id, mov.libros);
        }
        return;
      }

      try {
        const librosDeEstaCorriente = await obtenerLibrosConCache(mov.id);

        setMovimientosData((prevData) =>
          prevData.map((item) =>
            item.id === mov.id ? { ...item, libros: librosDeEstaCorriente } : item
          )
        );

        setMovimientoActivo((prev) =>
          prev?.id === mov.id ? { ...prev, libros: librosDeEstaCorriente } : prev
        );
      } catch (error) {
        console.error('Error al recuperar libros para la vista previa:', error);
      }
    },
    [obtenerLibrosConCache]
  );

  const programarPrevisualizacion = useCallback(
    (mov) => {
      setMovimientoActivo((prev) => {
        if (prev?.id === mov.id) return prev;
        const cached = librosCache.get(mov.id);
        return cached ? { ...mov, libros: cached } : mov;
      });

      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }

      if (librosCache.has(mov.id) || Array.isArray(mov.libros)) {
        return;
      }

      hoverTimeoutRef.current = setTimeout(() => {
        cargarLibrosPrevisualizacion(mov);
      }, 220);
    },
    [cargarLibrosPrevisualizacion]
  );

  useEffect(() => {
    if (!isOpen) {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }
      return;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    if (movimientosRef.current.length === 0) {
      setCargando(true);
      corrienteLiterariaService
        .obtenerTodos()
        .then((data) => {
          const lista = Array.isArray(data) ? data : [];
          setMovimientosData(lista);
          if (lista.length > 0) {
            setMovimientoActivo(lista[0]);
            cargarLibrosPrevisualizacion(lista[0]);
          }
        })
        .catch((err) =>
          console.error('Error al sincronizar el menú overlay con la DB:', err)
        )
        .finally(() => setCargando(false));
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }
    };
  }, [isOpen, onClose, cargarLibrosPrevisualizacion]);

  return (
    <div
      className={`fullscreen-menu-overlay ${isOpen ? 'is-open' : ''}`}
      aria-hidden={!isOpen}
    >
      <header className="menu-overlay-header">
        <span className="menu-logo">Infinita Deriva</span>
        <button type="button" className="menu-close-btn" onClick={onClose}>
          CERRAR <span>×</span>
        </button>
      </header>

      <div className="menu-overlay-body">
        <div className="menu-col-left">
          <span className="menu-section-subtitle">Corrientes Literarias</span>

          {cargando ? (
            <div className="menu-loading-msg">Sincronizando catálogo...</div>
          ) : (
            <nav className="menu-nav-list" aria-label="Corrientes literarias">
              {movimientosData.map((mov) => (
                <div
                  key={mov.id}
                  className={`menu-nav-item ${movimientoActivo?.id === mov.id ? 'active' : ''}`}
                  onMouseEnter={() => programarPrevisualizacion(mov)}
                >
                  <Link
                    to={`/corriente/${mov.id}`}
                    onClick={onClose}
                    className="menu-nav-link"
                  >
                    {mov.nombre}
                  </Link>
                  <span className="menu-nav-year">
                    {mov.periodo || mov.epoca || 'S. Época'}
                  </span>
                </div>
              ))}
            </nav>
          )}

          <footer className="menu-col-footer-links">
            <Link to="/" onClick={onClose}>INICIO</Link>
            <Link to="/libros" onClick={onClose}>CATÁLOGO</Link>
            <Link to="/login" onClick={onClose}>MI CUENTA</Link>
            <Link to="/admin" onClick={onClose} className="menu-admin-link">⚙️ ADMIN</Link>
          </footer>
        </div>

        <div className="menu-col-right">
          {movimientoActivo && (
            <>
              <div className="preview-movement-info">
                <span className="preview-epoca">
                  {movimientoActivo.periodo || movimientoActivo.epoca || 'S. Época'}
                </span>
                <h2 className="preview-nombre">{movimientoActivo.nombre}</h2>
                <p className="preview-descripcion">
                  {movimientoActivo.fundamentos || 'Sin descripción disponible por el momento.'}
                </p>
              </div>

              <div className="preview-books-list">
                {movimientoActivo.libros &&
                  movimientoActivo.libros.slice(0, 3).map((libro, idx) => (
                    <div key={libro.id || idx} className="preview-book-row">
                      <div className="book-row-left">
                        <h4 className="preview-book-title">{libro.titulo}</h4>
                        <p className="preview-book-meta">
                          {libro.autor} · {libro.anioPublicacion || libro.ano}
                        </p>
                      </div>
                      <span className="book-row-arrow">↗</span>
                    </div>
                  ))}

                {movimientoActivo.libros && movimientoActivo.libros.length === 0 && (
                  <p className="preview-empty-msg">
                    No hay títulos registrados en esta corriente.
                  </p>
                )}
              </div>

              <Link
                to={`/corriente/${movimientoActivo.id}`}
                onClick={onClose}
                className="view-all-movement-btn"
              >
                VER TODO {movimientoActivo.nombre.toUpperCase()} <span>↗</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MenuOverlay;