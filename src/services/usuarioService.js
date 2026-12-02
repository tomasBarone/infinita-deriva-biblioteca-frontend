import api from "./api";



export const listarUsuarios = async ({ page = 0, size = 10 } = {}) => {
  const { data } = await api.get('/usuarios/all', {
    params: { page, size },
  });
  return data; // Page<UserResponseDTO>: { content, totalPages, totalElements, number, size }
};