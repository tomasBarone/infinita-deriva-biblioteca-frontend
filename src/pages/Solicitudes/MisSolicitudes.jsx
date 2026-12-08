import { useEffect, useState } from "react";
import { obtenerMisOrdenes } from "../../services/ordenService";
import "./MisSolicitudes.css";

const obtenerEstado = (orden) =>
  orden?.estado || orden?.status || "PENDIENTE";

const obtenerFecha = (orden) => {
  const raw = orden?.fechaCreacion || orden?.fecha || orden?.createdAt;
  if (!raw) return "-";
  const fecha = new Date(raw);
  return Number.isNaN(fecha.getTime())
    ? String(raw)
    : fecha.toLocaleDateString("es-AR");
};

const obtenerObras = (orden) => {
  const lista =
    orden?.items || orden?.detalles || orden?.detalleOrden || orden?.libros;
  if (!Array.isArray(lista) || lista.length === 0) {
    return orden?.tituloLibro || orden?.libroTitulo || "-";
  }
  return lista
    .map((item) => {
      const titulo =
        item?.tituloLibro ||
        item?.libro?.titulo ||
        item?.libroTitulo ||
        item?.titulo;
      const cant = item?.cantidad ? ` (x${item.cantidad})` : "";
      return titulo ? `${titulo}${cant}` : null;
    })
    .filter(Boolean)
    .join(", ");
};

export default function MisSolicitudes() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarOrdenes = async () => {
    setCargando(true);
    setError("");
    try {
      const data = await obtenerMisOrdenes();
      const listaOrdenes = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
        ? data.content
        : [];
      setOrdenes(listaOrdenes);
    } catch (err) {
      console.error("Error al obtener órdenes del usuario:", err);
      setError(
        err?.response?.data?.message ||
          "No se pudieron cargar tus solicitudes de préstamo."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarOrdenes();
  }, []);

  return (
    <section className="mis-solicitudes-container">
      <div className="mis-solicitudes-header">
        <span className="mis-solicitudes-kicker">CUENTA DE SOCIO</span>
        <h1>Mis Solicitudes</h1>
        <p>
          Consultá el estado y el detalle de tus solicitudes de préstamo realizadas.
        </p>
      </div>

      <div className="mis-solicitudes-toolbar">
        <span className="mis-solicitudes-counter">
          Solicitudes realizadas: <strong>{ordenes.length}</strong>
        </span>
        <button
          type="button"
          onClick={cargarOrdenes}
          className="mis-solicitudes-btn"
        >
          Actualizar
        </button>
      </div>

      {error && <div className="mis-solicitudes-error">{error}</div>}

      {cargando ? (
        <div className="mis-solicitudes-empty">Cargando tus solicitudes...</div>
      ) : (
        <div className="mis-solicitudes-tabla-wrap">
          <table className="mis-solicitudes-tabla">
            <thead>
              <tr>
                <th>Solicitud</th>
                <th>Fecha</th>
                <th>Obras</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {ordenes.length > 0 ? (
                ordenes.map((orden, index) => (
                  <tr key={orden.id ?? index}>
                    <td className="mis-solicitudes-ref">
                      #{orden.id ?? index + 1}
                    </td>
                    <td>{obtenerFecha(orden)}</td>
                    <td>{obtenerObras(orden)}</td>
                    <td>
                      <span className="mis-solicitudes-estado">
                        {obtenerEstado(orden)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="mis-solicitudes-empty">
                    Todavía no realizaste ninguna solicitud de préstamo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}