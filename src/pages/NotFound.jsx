import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main
      style={{
        minHeight: '55vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        textAlign: 'center',
        backgroundColor: '#faf4e9',
        color: '#2c1810',
      }}
    >
      <p
        style={{
          fontSize: '0.8rem',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          marginBottom: '12px',
          opacity: 0.75,
        }}
      >
        Error 404 · Folio extraviado
      </p>
      <h2
        style={{
          fontFamily: '"Playfair Display", Georgia, serif',
          fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)',
          fontWeight: 400,
          margin: '0 0 14px 0',
        }}
      >
        Esta página no forma parte del catálogo
      </h2>
      <p
        style={{
          maxWidth: '460px',
          lineHeight: 1.6,
          margin: '0 0 28px 0',
        }}
      >
        La dirección que ingresaste no existe o fue movida. Podés volver a la portada para retomar la lectura.
      </p>
      <Link
        to="/"
        style={{
          padding: '12px 24px',
          backgroundColor: '#3d2314',
          color: '#fcfaf2',
          textDecoration: 'none',
          fontSize: '0.8rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        Volver al inicio →
      </Link>
    </main>
  );
}

export default NotFound;