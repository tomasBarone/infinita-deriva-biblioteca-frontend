import React from 'react';

export const parseMarkdownText = (texto) => {
    if (!texto) return null;

    return texto.split('\n').map((parrafo, idxParrafo) => {
        if (!parrafo.trim()) return null;

        const partes = parrafo.split(/(\*\*.*?\*\*)/g);

        return (
            <p key={idxParrafo} className="parrafo-analisis">
                {partes.map((parte, idxParte) => {
                    if (parte.startsWith('**') && parte.endsWith('**')) {
                        const textoContenido = parte.slice(2, -2);
                        return (
                            <strong key={idxParte} className="keyword-highlight">
                                {textoContenido}
                            </strong>
                        );
                    }
                    return parte;
                })}
            </p>
        );
    });
};