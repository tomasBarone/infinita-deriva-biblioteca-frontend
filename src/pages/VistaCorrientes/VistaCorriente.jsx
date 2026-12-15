import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import libroService from '../../services/libroService';
import corrienteLiterariaService from '../../services/corrienteLiterariaService';
import LibroCard from '../../components/LibroCard/LibroCard';
import SeccionImagenParallax from '../../components/SeccionImagenParallax/SeccionImagenParallax';
import { obtenerImagenCorriente } from '../../data/imagenesCorrientes';
import './VistaCorriente.css';

const VistaCorriente = () => {
    const { id } = useParams();

    const [libros, setLibros] = useState([]);
    const [corriente, setCorriente] = useState(null);
    const [cargando, setCargando] = useState(true);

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
    }, [id]);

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
                    {libros.length} {libros.length === 1 ? 'Título' : 'Títulos'}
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

                {libros.length === 0 && (
                    <div className="vista-corriente__vacio">
                        No hay obras registradas en esta corriente por el momento.
                    </div>
                )}
            </div>
        </div>
    );
};

export default VistaCorriente;