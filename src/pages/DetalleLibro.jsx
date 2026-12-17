import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import libroService from '../services/libroService';
import analisisService from '../services/analisisService';
import BotonGuardarLectura from '../components/Guardar/BotonGuardarLectura';
import './DetalleLibro.css';
import { parseMarkdownText } from '../components/ParseMarkDown';

const formatearAnio = (anio) => {
    if (anio === null || anio === undefined || anio === '') return '-';
    const numero = Number(anio);
    if (Number.isNaN(numero)) return String(anio);
    if (numero < 0) return `${Math.abs(numero)} a. C.`;
    return String(numero);
};

const DetalleLibro = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [libro, setLibro] = useState(null);
    const [contextoHistorico, setContextoHistorico] = useState(null);
    const [acordeonContextoAbierto, setAcordeonContextoAbierto] = useState(false);

    const [cargando, setCargando] = useState(true);
    const [errorImagen, setErrorImagen] = useState(false);
    const [errorIlustracion, setErrorIlustracion] = useState(false);
    const [ultimoReservado, setUltimoReservado] = useState(null);

    useEffect(() => {
        const obtenerDatosCompletos = async () => {
            setCargando(true);
            try {
                const [dataLibro, dataAnalisis] = await Promise.all([
                    libroService.obtenerPorId(id),
                    analisisService.obtenerPorLibroId(id).catch(() => null)
                ]);

                setLibro(dataLibro);
                setErrorImagen(false);
                setErrorIlustracion(false);

                if (dataAnalisis && dataAnalisis.contextoHistorico) {
                    setContextoHistorico(dataAnalisis.contextoHistorico);
                } else {
                    setContextoHistorico(null);
                }
            } catch (error) {
                console.error('Error al cargar el detalle del libro:', error);
            } finally {
                setCargando(false);
            }
        };

        obtenerDatosCompletos();
    }, [id]);

    const agregarAReservasLocales = (libroObjeto, usuarioKey) => {
        const storageKey = `reservas_pendientes_${usuarioKey}`;
        const reservasActuales = JSON.parse(localStorage.getItem(storageKey)) || [];
        const existeIndex = reservasActuales.findIndex((item) => item.libro.id === libroObjeto.id);

        if (existeIndex >= 0) {
            reservasActuales[existeIndex].cantidad = 1;
        } else {
            reservasActuales.push({ libro: libroObjeto, cantidad: 1 });
        }

        localStorage.setItem(storageKey, JSON.stringify(reservasActuales));
        window.dispatchEvent(new Event('reservas_updated'));
    };

    const handleAgregarAReservas = () => {
        if (!libro) return;

        const usuarioKey = user?.sub || user?.username;
        if (!usuarioKey) {
            toast.info('Iniciá sesión con tu Pase Lector para solicitar ejemplares.');
            navigate('/login', { state: { from: location.pathname } });
            return;
        }

        agregarAReservasLocales(libro, usuarioKey);
        setUltimoReservado(libro);
    };

    if (cargando) {
        return (
            <div className="detalle-libro-estado">
                Consultando cédula de archivo...
            </div>
        );
    }

    if (!libro) {
        return (
            <div className="detalle-libro-estado">
                Obra no encontrada en el acervo.
            </div>
        );
    }

    const mostrarImagenReal = Boolean(libro.imagenUrl) && !errorImagen;
    const mostrarIlustracion = Boolean(libro.imagenIlustracion) && !errorIlustracion;
    const tieneStock = libro.ejemplares > 0;
    const anioFormateado = formatearAnio(libro.anioPublicacion);
    const tieneAnio = libro.anioPublicacion !== null && libro.anioPublicacion !== undefined && libro.anioPublicacion !== '';

    return (
        <div className="detalle-libro-page">
            {ultimoReservado && (
                <div className="reserva-popup-overlay">
                    <div className="reserva-popup-card">
                        <div className="reserva-popup-header">
                            <span className="reserva-popup-title">
                                Agregado a Reservas
                            </span>
                            <button
                                type="button"
                                onClick={() => setUltimoReservado(null)}
                                className="reserva-popup-close"
                                title="Cerrar"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="reserva-popup-body">
                            <img
                                src={ultimoReservado.imagenUrl}
                                alt={ultimoReservado.titulo}
                                className="reserva-popup-img"
                            />
                            <div>
                                <h4 className="reserva-popup-book-title">
                                    {ultimoReservado.titulo}
                                </h4>
                                <span className="reserva-popup-author">
                                    {ultimoReservado.autor}
                                </span>
                                <span className="reserva-popup-note">
                                    Préstamo renovable (14 días)
                                </span>
                            </div>
                        </div>

                        <div className="reserva-popup-footer">
                            <button
                                type="button"
                                onClick={() => {
                                    setUltimoReservado(null);
                                    navigate('/reservas');
                                }}
                                className="reserva-popup-action"
                            >
                                Ver Reservas
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CABECERA NEGRA INSTITUCIONAL */}
            <header className="detalle-libro-header">
                <Link to="/catalogo" className="detalle-libro-back-link">
                    ← Catálogo
                </Link>

                <p className="detalle-libro-meta-top">
                    {libro.corrienteNombre || 'LITERATURA UNIVERSAL'} {tieneAnio ? `· ${anioFormateado}` : ''}
                </p>

                <h1 className="detalle-libro-titulo">
                    {libro.titulo}
                </h1>

                <p className="detalle-libro-autor">
                    {libro.autor}
                </p>
            </header>

            {/* 1. VITRINA CENTRAL */}
            <section className="detalle-libro-vitrina">
                <div className="detalle-libro-portada-marco">
                    {mostrarImagenReal ? (
                        <img
                            src={libro.imagenUrl}
                            alt={`Portada de ${libro.titulo}`}
                            className="detalle-libro-portada-img"
                            onError={() => setErrorImagen(true)}
                        />
                    ) : (
                        <div className="detalle-libro-portada-fallback">
                            <div>
                                <span className="detalle-libro-fallback-anio">
                                    {tieneAnio ? anioFormateado : ''}
                                </span>
                                <h2 className="detalle-libro-fallback-titulo">
                                    {libro.titulo}
                                </h2>
                            </div>
                            <span className="detalle-libro-fallback-autor">
                                {libro.autor}
                            </span>
                        </div>
                    )}
                </div>
            </section>

            {/* 2. COLUMNA CENTRAL DE LECTURA */}
            <section className="detalle-libro-cuerpo">
                <h2 className="detalle-libro-subtitulo">
                    Una Aproximación
                </h2>

                <p className="detalle-libro-autor-anio">
                    {libro.autor} {tieneAnio ? `(${anioFormateado})` : ''}
                </p>

                <p className="detalle-libro-sinopsis">
                    {libro.sinopsis && libro.sinopsis.length > 5
                        ? libro.sinopsis
                        : 'Sin descripción disponible para esta edición en el acervo actual.'}
                </p>
            </section>

      
            {/* 3. RECURSO ACADÉMICO, FICHA TÉCNICA, ACCIONES Y CONTEXTO */}
            <section className="detalle-libro-cuerpo detalle-libro-cuerpo--inferior">
                <div className="detalle-recurso-card">
                    <div>
                        <span className="detalle-recurso-kicker">
                            RECURSO ACADÉMICO
                        </span>
                        <span className="detalle-recurso-titulo">
                            Análisis filosófico, estructura y guía de lectura
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate(`/libro/${libro.id}/analisis`)}
                        className="detalle-recurso-btn"
                    >
                        Ver Análisis
                    </button>
                </div>

                {/* FICHA TÉCNICA */}
                <div className="detalle-ficha-tecnica">
                    <FilaMetadato etiqueta="Autor" valor={libro.autor} />
                    <FilaMetadato etiqueta="Corriente Literaria" valor={libro.corrienteNombre || 'Literatura Universal'} />
                    <FilaMetadato etiqueta="Género" valor={libro.generoNombre || '-'} />
                    <FilaMetadato etiqueta="Subgénero" valor={libro.subgeneroNombre || '-'} />
                    <FilaMetadato etiqueta="Año de Publicación" valor={anioFormateado} />
                    <FilaMetadato etiqueta="ISBN" valor={libro.isbn || '-'} />
                    <FilaMetadato
                        etiqueta="Registro de Archivo"
                        valor={`REF: ID-${libro.id}${libro.isbn ? ` · ISBN ${libro.isbn}` : ''}`}
                    />
                    <FilaMetadato
                        etiqueta="Disponibilidad"
                        valor={
                            <span className={tieneStock ? 'stock-disponible' : 'stock-agotado'}>
                                {tieneStock
                                    ? `Disponible (${libro.ejemplares} ${libro.ejemplares === 1 ? 'unidad' : 'unidades'})`
                                    : 'Ejemplares agotados'}
                            </span>
                        }
                    />
                </div>

                {/* BOTONES DE ACCIÓN */}
                <div className="detalle-acciones">
                    <button
                        type="button"
                        disabled={!tieneStock}
                        onClick={handleAgregarAReservas}
                        className={`detalle-btn-reservar ${tieneStock ? 'is-enabled' : 'is-disabled'}`}
                    >
                        Reservar Ejemplar
                    </button>

                    <BotonGuardarLectura libroId={libro.id} variante="texto" />
                </div>

             
            </section>

                  {/* ILUSTRACIÓN / OBRA PICTÓRICA OPCIONAL A ANCHO COMPLETO */}
            {mostrarIlustracion && (
                <section className="detalle-ilustracion-banda">
                    <div className="detalle-ilustracion-inner">
                        <figure className="detalle-ilustracion-figure">
                            <img
                                src={libro.imagenIlustracion}
                                alt={libro.ilustracionEpigrafe || `Ilustración de ${libro.titulo}`}
                                className="detalle-ilustracion-img"
                                onError={() => setErrorIlustracion(true)}
                            />
                            {libro.ilustracionEpigrafe && (
                                <figcaption className="detalle-ilustracion-epigrafe">
                                    {libro.ilustracionEpigrafe}
                                </figcaption>
                            )}
                        </figure>
                    </div>
                </section>
            )}


               {/* ACORDEÓN DE CONTEXTO HISTÓRICO */}
                {contextoHistorico && (
                    <div className="detalle-acordeon">
                        <button
                            type="button"
                            onClick={() => setAcordeonContextoAbierto(!acordeonContextoAbierto)}
                            className="detalle-acordeon-trigger"
                        >
                            <span className="detalle-acordeon-titulo">
                                Contexto Histórico
                            </span>
                            <span className="detalle-acordeon-icono">
                                {acordeonContextoAbierto ? '−' : '+'}
                            </span>
                        </button>

                        {acordeonContextoAbierto && (
                        <div className="detalle-acordeon-contenido">
                            {parseMarkdownText(contextoHistorico)}
                        </div>
                        )}
                    </div>
                )}

        </div>
    );
};

/* Componente auxiliar para cada fila de la cédula técnica */
const FilaMetadato = ({ etiqueta, valor }) => (
    <div className="detalle-ficha-fila">
        <span className="detalle-ficha-etiqueta">
            {etiqueta}
        </span>
        <span className="detalle-ficha-valor">
            {valor}
        </span>
    </div>
);

export default DetalleLibro;