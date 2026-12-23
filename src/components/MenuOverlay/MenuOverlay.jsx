import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import libroService from '../../services/libroService';
import './MenuOverlay.css';

function MenuOverlay({ isOpen, onClose }) {
  const [movimientosData, setMovimientosData] = useState([]);
  const [movimientoActivo, setMovimientoActivo] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    if (movimientosData.length === 0) {
      setCargando(true);
      corrienteLiterariaService.obtenerTodos()
        .then(data => {
          setMovimientosData(data);
          if (data.length > 0) {
            setMovimientoActivo(data[0]);
            cargarLibrosPrevisualizacion(data[0]);
          }
        })
        .catch(err => console.error('Error al sincronizar el menú overlay con la DB:', err))
        .finally(() => setCargando(false));
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

const cargarLibrosPrevisualizacion = async (mov) => {
    setMovimientoActivo(mov);

    if (!mov.libros) {
      try {
        const respuesta = await libroService.getLibrosPorCorriente(mov.id, 0, 3);
        const librosDeEstaCorriente = Array.isArray(respuesta)
          ? respuesta
          : (respuesta?.content ?? []);

        setMovimientosData(prevData =>
          prevData.map(item =>
            item.id === mov.id ? { ...item, libros: librosDeEstaCorriente } : item
          )
        );

        setMovimientoActivo(prev =>
          prev?.id === mov.id ? { ...prev, libros: librosDeEstaCorriente } : prev
        );
      } catch (error) {
        console.error('Error al recuperar libros para la vista previa:', error);
      }
    }
  };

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
        {/* COLUMNA IZQUIERDA: CORRIENTES LITERARIAS */}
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
                  onMouseEnter={() => cargarLibrosPrevisualizacion(mov)}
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

        {/* COLUMNA DERECHA: PREVISUALIZACIÓN (SOLO DESKTOP / TABLET) */}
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
                {(() => {
                  const librosPreview = Array.isArray(movimientoActivo.libros)
                    ? movimientoActivo.libros
                    : (movimientoActivo.libros?.content ?? []);

                  if (librosPreview.length === 0 && movimientoActivo.libros) {
                    return (
                      <p className="preview-empty-msg">
                        No hay títulos registrados en esta corriente.
                      </p>
                    );
                  }

                  return librosPreview.slice(0, 3).map((libro, idx) => (
                    <div key={libro.id || idx} className="preview-book-row">
                      <div className="book-row-left">
                        <h4 className="preview-book-title">{libro.titulo}</h4>
                        <p className="preview-book-meta">
                          {libro.autor} · {libro.anioPublicacion || libro.ano}
                        </p>
                      </div>
                      <span className="book-row-arrow">↗</span>
                    </div>
                  ));
                })()}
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