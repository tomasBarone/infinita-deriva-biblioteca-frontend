import api from './api';
import axios from 'axios';

export const libroService = {
  obtenerTodos: async (pagina = 0, tamano = 1000) => {
    try {
     
      const response = await api.get('/libros/all', {
        params: { page: pagina, size: tamano }
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener los libros:', error);
      throw error;
    }
  },

  // 2. Método de conveniencia si algún componente necesita SÓLO el Array de libros
  obtenerListaPlana: async () => {
    try {
      // Pedimos un tamaño grande para traer todo en una sola solicitud
      const response = await api.get('/libros/all', {
        params: { page: 0, size: 1000 }
      });
      return response.data.content; // Devuelve directamente el Array []
    } catch (error) {
      console.error('Error al obtener la lista plana de libros:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/libros/${id}`);
      console.log(`Datos obtenidos para el libro con ID ${id}:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener el libro con ID ${id}:`, error);
      throw error;
    }
  },

  getLibrosPorCorriente: async (movimientoId) => {
        const response = await api.get(`/libros/movimiento/${movimientoId}`);
        return response.data;
    },



 filtrarAvanzado: async (arg1, anioInicioArg, anioFinArg, pageArg = 0, sizeArg = 10) => {
  const esObjeto = arg1 && typeof arg1 === 'object' && !Array.isArray(arg1);

  const params = esObjeto
    ? {
        query: arg1.query?.trim() || undefined,
        corrienteId: arg1.corrienteId || undefined,
        subgeneroId: arg1.subgeneroId || undefined,
        anioInicio: arg1.anioInicio || undefined,
        anioFin: arg1.anioFin || undefined,
        page: arg1.page ?? 0,
        size: arg1.size ?? 10
      }
    : {
        query: arg1?.trim() || undefined,
        corrienteId: undefined,
        subgeneroId: undefined,
        anioInicio: anioInicioArg || undefined,
        anioFin: anioFinArg || undefined,
        page: pageArg,
        size: sizeArg
      };

  const response = await api.get('/libros/filtrar-avanzado', { params });
  return response.data;
},


  crear: async (libroDTO) => {
    console.log('Enviando libroDTO al servidor:', libroDTO);
    const response = await api.post('/libros/crear', libroDTO); 
    console.log('Respuesta del servidor al crear libro:', response.data);
    return response.data;
  },

  buscar: async(query) => {
    const response = await api.get('/libros/buscar', {
      params: { query }
    });
    return response.data;
  },

crearConFoto: async (libroData, archivoImagen, archivoIlustracion = null) => {
    const formData = new FormData();

    formData.append(
      'libro',
      new Blob([JSON.stringify(libroData)], { type: 'application/json' })
    );

    if (archivoImagen) {
      formData.append('imagen', archivoImagen);
    }

    if (archivoIlustracion) {
      formData.append('imagenIlustracion', archivoIlustracion);
    }

    const response = await api.post(`/libros/con-foto`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/libros/eliminar/${id}`); 
    return response.data;
  },

 
  actualizar: async (id, libroDTO) => {
    console.log('Enviando libroDTO al servidor para actualizar:', libroDTO);
    const response = await api.put(`/libros/actualizar/${id}`, libroDTO);
    return response.data;
  },

actualizarConFoto: async (id, libroData, archivoImagen, archivoIlustracion = null) => {
    const formData = new FormData();
    formData.append('libro', new Blob([JSON.stringify(libroData)], { type: 'application/json' }));

    if (archivoImagen) {
      formData.append('imagen', archivoImagen);
    }

    if (archivoIlustracion) {
      formData.append('imagenIlustracion', archivoIlustracion);
    }

    const response = await api.put(`/libros/actualizar/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
}

};

export default libroService;