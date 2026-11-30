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

export const listarTodasLasOrdenes = async () => {
  const response = await api.get("/ordenes/todas");
  return response.data;
};

export const aprobarOrden = async (id) => {
  const response = await api.patch(`/ordenes/${id}/aprobar`);
  return response.data;
};

export const rechazarOrden = async (id) => {
  const response = await api.patch(`/ordenes/${id}/rechazar`);
  return response.data;
};


export const obtenerMisOrdenes = async () => {
  const response = await api.get("/ordenes/ordenes-usuario");
  return response.data;
};