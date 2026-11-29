import api from "./api";

export const listarUsuarios = async () => {
  const response = await api.get("/usuarios/all");
  return response.data;
};