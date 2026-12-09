import api from "./api";

export const crearOrden = async (items) => {
  const response = await api.post("/ordenes", items, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const obtenerOrdenesUsuario = async () => {
  const response = await api.get("/ordenes/ordenes-usuario");
  return response.data;
};

export const listarTodasLasOrdenes = async ({ page = 0, size = 10, estado = '' } = {}) => {
  const params = { page, size };
  if (estado && estado !== 'TODAS') {
    params.estado = estado;
  }
  const { data } = await api.get('/ordenes/todas', { params });
  return data; // Page<OrdenResponseDTO>: { content, totalPages, totalElements, number, size }
};

export const aprobarOrden = async (id) => {
  const response = await api.patch(`/ordenes/${id}/aprobar`);
  return response.data;
};

export const rechazarOrden = async (id) => {
  const response = await api.patch(`/ordenes/${id}/rechazar`);
  return response.data;
};


export const obtenerMisOrdenes = async (page = 0, size = 10) => {
  const response = await api.get("/ordenes/ordenes-usuario", {
    params: { page, size },
  });
  return response.data;
};


export const devolverOrden = async (id) => {
  const response = await api.patch(`/ordenes/${id}/devolver`);
  return response.data;
};

export const obtenerCupoOrdenes = async () => {
  const response = await api.get("/ordenes/cupo");
  return response.data;
};