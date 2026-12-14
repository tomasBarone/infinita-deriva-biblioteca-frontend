import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SearchOverlay from '../SearchOverlay/SearchOverlay';
import './Navbar.css';

function Navbar({ onToggleMenu }) {
    const { user, cerrarSesion } = useAuth();
    const navigate = useNavigate();
    const [searchOpen, setSearchOpen] = useState(false);
    const [cantidadReservas, setCantidadReservas] = useState(0);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [mobileSeccionAbierta, setMobileSeccionAbierta] = useState(null);
    const [menuAbierto, setMenuAbierto] = useState(null);
    const navRef = useRef(null);

    // 1. Contador de reservas y clic fuera
    useEffect(() => {
        const actualizarContador = () => {
            const usuarioKey = user?.sub || user?.username;
            if (!usuarioKey) {
                setCantidadReservas(0);
                return;
            }
            const pendientes = JSON.parse(localStorage.getItem(`reservas_pendientes_${usuarioKey}`)) || [];
            const total = pendientes.reduce((acc, item) => acc + (item.cantidad || 1), 0);
            setCantidadReservas(total);
        };

        actualizarContador();
        window.addEventListener('storage', actualizarContador);
        window.addEventListener('reservas_updated', actualizarContador);

        const handleClickOutside = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setMenuAbierto(null);
                setMobileNavOpen(false);
                setMobileSeccionAbierta(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('storage', actualizarContador);
            window.removeEventListener('reservas_updated', actualizarContador);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [user]);

    // 2. Limpieza automática al cambiar entre vista móvil/compacta y escritorio (1440px)
    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 1440px)');

        const handleViewportChange = (e) => {
            if (e.matches) {
                setMenuAbierto(null);
            } else {
                setMobileNavOpen(false);
                setMobileSeccionAbierta(null);
            }
        };

        handleViewportChange(mediaQuery);
        mediaQuery.addEventListener('change', handleViewportChange);

        return () => {
            mediaQuery.removeEventListener('change', handleViewportChange);
        };
    }, []);

    const cerrarTodo = () => {
        setMenuAbierto(null);
        setMobileNavOpen(false);
        setMobileSeccionAbierta(null);
    };

    const handleToggleMenu = (menuName) => {
        setMobileNavOpen(false);
        setMobileSeccionAbierta(null);
        setSearchOpen(false);
        setMenuAbierto(prev => (prev === menuName ? null : menuName));
    };

    const handleToggleMobileNav = () => {
        setMenuAbierto(null);
        setSearchOpen(false);
        setMobileNavOpen(prev => {
            const siguiente = !prev;
            if (!siguiente) {
                setMobileSeccionAbierta(null);
            }
            return siguiente;
        });
    };

    const handleToggleMobileSeccion = (seccion) => {
        setMobileSeccionAbierta(prev => (prev === seccion ? null : seccion));
    };

    const handleLogout = () => {
        cerrarSesion();
        localStorage.removeItem('nombreUsuario');
        setCantidadReservas(0);
        cerrarTodo();
        window.dispatchEvent(new Event('reservas_updated'));
        navigate('/login');
    };

    const esAdmin = Boolean(
        user?.roles?.includes('ROLE_ADMIN') ||
        user?.role === 'ROLE_ADMIN' ||
        user?.authorities?.some(a => a.authority === 'ROLE_ADMIN')
    );

    const nombreUsuario = localStorage.getItem('nombreUsuario') || user?.sub || user?.username || 'Lector';

    return (
        <div ref={navRef} className="navbar-wrapper">
            <header className="navbar-header">
                {/* IZQUIERDA: DISPARADOR MENÚ CORRIENTES */}
                <div
                    onClick={() => {
                        cerrarTodo();
                        onToggleMenu?.();
                    }}
                    className="navbar-menu-trigger"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            cerrarTodo();
                            onToggleMenu?.();
                        }
                    }}
                >
                    <span className="navbar-menu-icon">☰</span>
                    <span className="navbar-menu-text">CORRIENTES LITERARIAS</span>
                </div>

                {/* CENTRO: MARCA EDITORIAL */}
                <Link to="/" className="navbar-logo-link" onClick={cerrarTodo}>
                    <h1 className="navbar-logo-title">Infinita Deriva</h1>
                    <h3 className="navbar-logo-subtitle">Una biblioteca para lectores curiosos</h3>
                </Link>

                {/* DERECHA (DESKTOP): OPCIONES SUPERIORES */}
                <div className="navbar-utils-inline">
                    <div className="nav-dropdown-container">
                        <button
                            type="button"
                            className={`nav-text-btn ${menuAbierto === 'salas' ? 'active' : ''}`}
                            onClick={() => handleToggleMenu('salas')}
                        >
                            Salas & Sede {menuAbierto === 'salas' ? '∧' : '∨'}
                        </button>
                    </div>

                    <div className="nav-dropdown-container">
                        <button
                            type="button"
                            className={`nav-text-btn ${menuAbierto === 'pase' ? 'active' : ''}`}
                            onClick={() => handleToggleMenu('pase')}
                        >
                            Pase Lector {menuAbierto === 'pase' ? '∧' : '∨'}
                        </button>
                    </div>

                    <span className="nav-sep">|</span>

                    <button
                        type="button"
                        onClick={() => { setSearchOpen(true); cerrarTodo(); }}
                        className="nav-text-btn"
                    >
                        BUSCAR
                    </button>

                    <span className="nav-sep">|</span>

                    {user ? (
                        <div className="nav-dropdown-container">
                            <button
                                type="button"
                                className={`nav-text-btn socio-trigger ${menuAbierto === 'usuario' ? 'active' : ''}`}
                                onClick={() => handleToggleMenu('usuario')}
                            >
                                CUENTA {menuAbierto === 'usuario' ? '∧' : '∨'}
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="nav-text-btn socio-trigger" onClick={cerrarTodo}>
                            ACCESO SOCIO
                        </Link>
                    )}
                </div>

                {/* BLOQUE DE ACCIONES AGRUPADAS (CORRIENTES / MENÚ / BUSCAR) */}
                <div className="navbar-mobile-actions" role="group" aria-label="Acciones de navegación">
                    <button
                        type="button"
                        onClick={() => {
                            cerrarTodo();
                            onToggleMenu?.();
                        }}
                        className="mobile-action-tile is-primary"
                        aria-label="Corrientes literarias"
                        title="Corrientes literarias"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                            <line x1="4" y1="6" x2="20" y2="6" />
                            <line x1="4" y1="12" x2="20" y2="12" />
                            <line x1="4" y1="18" x2="20" y2="18" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        onClick={handleToggleMobileNav}
                        className={`mobile-action-tile ${mobileNavOpen ? 'is-active' : ''}`}
                        aria-expanded={mobileNavOpen}
                        aria-label="Menú de navegación"
                        title="Menú"
                    >
                        {mobileNavOpen ? (
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <line x1="6" y1="6" x2="18" y2="18" />
                                <line x1="18" y1="6" x2="6" y2="18" />
                            </svg>
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <line x1="8" y1="6" x2="20" y2="6" />
                                <line x1="8" y1="12" x2="20" y2="12" />
                                <line x1="8" y1="18" x2="20" y2="18" />
                                <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
                                <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
                                <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
                            </svg>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSearchOpen(true);
                            cerrarTodo();
                        }}
                        className="mobile-action-tile"
                        aria-label="Buscar"
                        title="Buscar"
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="7" />
                            <line x1="20.5" y1="20.5" x2="16.2" y2="16.2" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* MENÚ DESPLEGABLE EN MOBILE (ACORDEONES CERRADOS POR DEFECTO) */}
            {mobileNavOpen && (
                <nav className="mobile-nav-drawer" aria-label="Navegación móvil">
                    <div className="mobile-accordion-item">
                        <button
                            type="button"
                            className={`mobile-accordion-trigger ${mobileSeccionAbierta === 'salas' ? 'open' : ''}`}
                            onClick={() => handleToggleMobileSeccion('salas')}
                            aria-expanded={mobileSeccionAbierta === 'salas'}
                        >
                            <span>Salas & Sede</span>
                            <span className="mobile-accordion-arrow">
                                {mobileSeccionAbierta === 'salas' ? '∧' : '∨'}
                            </span>
                        </button>
                        {mobileSeccionAbierta === 'salas' && (
                            <div className="mobile-accordion-panel">
                                <Link to="/salas/generales" onClick={cerrarTodo}>Salas Generales de Lectura</Link>
                                <Link to="/salas/investigacion" onClick={cerrarTodo}>Mesas de Investigación Silenciosa</Link>
                                <Link to="/salas/cafe" onClick={cerrarTodo}>Gabinete y Café de Lectores</Link>
                                <Link to="/salas/sede" onClick={cerrarTodo}>Horarios y Ubicación de Sede</Link>
                            </div>
                        )}
                    </div>

                    <div className="mobile-accordion-item">
                        <button
                            type="button"
                            className={`mobile-accordion-trigger ${mobileSeccionAbierta === 'pase' ? 'open' : ''}`}
                            onClick={() => handleToggleMobileSeccion('pase')}
                            aria-expanded={mobileSeccionAbierta === 'pase'}
                        >
                            <span>Pase Lector</span>
                            <span className="mobile-accordion-arrow">
                                {mobileSeccionAbierta === 'pase' ? '∧' : '∨'}
                            </span>
                        </button>
                        {mobileSeccionAbierta === 'pase' && (
                            <div className="mobile-accordion-panel">
                                <Link to="/pase-lector" onClick={cerrarTodo}>¿Cómo obtener el Pase Lector?</Link>
                                <Link to="/pase-lector/reglamento" onClick={cerrarTodo}>Reglamento de Préstamos (14 Días)</Link>
                                <Link to="/pase-lector/manuscritos" onClick={cerrarTodo}>Acceso a Fondos y Manuscritos Raros</Link>
                            </div>
                        )}
                    </div>

                    <div className="mobile-accordion-item">
                        <button
                            type="button"
                            className={`mobile-accordion-trigger ${mobileSeccionAbierta === 'cuenta' ? 'open' : ''}`}
                            onClick={() => handleToggleMobileSeccion('cuenta')}
                            aria-expanded={mobileSeccionAbierta === 'cuenta'}
                        >
                            <span>Cuenta</span>
                            <span className="mobile-accordion-arrow">
                                {mobileSeccionAbierta === 'cuenta' ? '∧' : '∨'}
                            </span>
                        </button>
                        {mobileSeccionAbierta === 'cuenta' && (
                            <div className="mobile-accordion-panel">
                                {user ? (
                                    <>
                                        <span className="mobile-reader-meta">
                                            Socio · {nombreUsuario}{cantidadReservas > 0 ? ` (${cantidadReservas})` : ''}
                                        </span>
                                        <Link to="/reservas" onClick={cerrarTodo}>
                                            Solicitudes de Préstamo {cantidadReservas > 0 ? `(${cantidadReservas})` : ''}
                                        </Link>
                                        <Link to="/biblioteca" onClick={cerrarTodo}>Cuaderno de Lecturas</Link>
                                        <Link to="/mis-ordenes" onClick={cerrarTodo}>Mis Solicitudes</Link>
                                        {esAdmin && (
                                            <Link to="/admin" onClick={cerrarTodo}>Panel de Gestión Académica</Link>
                                        )}
                                        <button type="button" onClick={handleLogout} className="mobile-logout-btn">
                                            Cerrar sesión activa →
                                        </button>
                                    </>
                                ) : (
                                    <Link to="/login" onClick={cerrarTodo}>Acceso Socio</Link>
                                )}
                            </div>
                        )}
                    </div>
                </nav>
            )}

            {/* DRAWER LATERAL DESKTOP / TABLET */}
            {menuAbierto && (
                <>
                    <div className="dropdown-overlay-backdrop" onClick={cerrarTodo} />

                    <div className="dropdown-drawer-panel">
                        {menuAbierto === 'salas' && (
                            <div className="drawer-content-inner-general fade-in-content">
                                <div className="drawer-main-col">
                                    <div className="drawer-links-grid">
                                        <Link to="/salas/generales" onClick={cerrarTodo}>Salas Generales de Lectura</Link>
                                        <Link to="/salas/investigacion" onClick={cerrarTodo}>Mesas de Investigación Silenciosa</Link>
                                        <Link to="/salas/cafe" onClick={cerrarTodo}>Gabinete y Café de Lectores</Link>
                                        <Link to="/salas/sede" onClick={cerrarTodo}>Horarios y Ubicación de Sede</Link>
                                    </div>
                                </div>
                            </div>
                        )}

                        {menuAbierto === 'pase' && (
                            <div className="drawer-content-inner fade-in-content">
                                <div className="drawer-main-col">
                                    <div className="drawer-links-grid">
                                        <Link to="/pase-lector" onClick={cerrarTodo}>¿Cómo obtener el Pase Lector?</Link>
                                        <Link to="/pase-lector/reglamento" onClick={cerrarTodo}>Reglamento de Préstamos (14 Días)</Link>
                                        <Link to="/pase-lector/manuscritos" onClick={cerrarTodo}>Acceso a Fondos y Manuscritos Raros</Link>
                                    </div>
                                </div>
                            </div>
                        )}

                        {menuAbierto === 'usuario' && (
                            <div className="drawer-content-inner fade-in-content">
                                <div className="drawer-main-col">
                                    <p className="drawer-reader-badge">
                                        Socio · {nombreUsuario}{cantidadReservas > 0 ? ` (${cantidadReservas})` : ''}
                                    </p>
                                    <div className="drawer-links-grid">
                                        <Link to="/reservas" onClick={cerrarTodo}>
                                            Solicitudes de Préstamo {cantidadReservas > 0 ? `(${cantidadReservas})` : ''}
                                        </Link>
                                        <Link to="/biblioteca" onClick={cerrarTodo}>
                                            Cuaderno de Lecturas
                                        </Link>
                                        <Link to="/mis-ordenes" onClick={cerrarTodo}>
                                            Mis Solicitudes
                                        </Link>
                                        {esAdmin && (
                                            <Link to="/admin" onClick={cerrarTodo}>
                                                Panel de Gestión Académica
                                            </Link>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <button type="button" onClick={handleLogout} className="nav-text-btn sesion">
                                        CERRAR SESIÓN ACTIVA →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}

            <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </div>
    );
}

export default Navbar;