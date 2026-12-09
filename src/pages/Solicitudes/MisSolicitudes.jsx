import { useEffect, useState } from "react";
import {
  devolverOrden,
  obtenerCupoOrdenes,
  obtenerMisOrdenes,
} from "../../services/ordenService";
import "./MisSolicitudes.css";

const TAMANO_PAGINA = 10;

const obtenerEstado = (orden) =>
  orden?.estado || orden?.status || "PENDIENTE";

const formatearFecha = (raw) => {
  if (!raw) return "-";
  const fecha = new Date(raw);
  return Number.isNaN(fecha.getTime())
    ? String(raw)
    : fecha.toLocaleDateString("es-AR");
};

const obtenerFechaCreacion = (orden) =>
  formatearFecha(orden?.fechaCreacion || orden?.fecha || orden?.createdAt);

const obtenerVencimiento = (orden) => {
  const estado = obtenerEstado(orden);
  if (estado === "DEVUELTA" && orden?.fechaDevolucion) {
    return `Devuelta el ${formatearFecha(orden.fechaDevolucion)}`;
  }
  if (orden?.fechaVencimiento) {
    return formatearFecha(orden.fechaVencimiento);
  }
  return "-";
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

const normalizarCupo = (data) => {
  if (typeof data === "number") {
    const activos = data;
    return { maximo: 4, activos, disponibles: Math.max(0, 4 - activos) };
  }
  const maximo = data?.maximo ?? 4;
  const activos = data?.activos ?? 0;
  const disponibles =
    data?.disponibles ?? Math.max(0, maximo - activos);
  return { maximo, activos, disponibles };
};

export default function MisSolicitudes() {
  const [ordenes, setOrdenes] = useState([]);
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [totalElementos, setTotalElementos] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [devolviendoId, setDevolviendoId] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cupo, setCupo] = useState({ maximo: 4, activos: 0, disponibles: 4 });

  const cargarOrdenes = async ({
    page = pagina,
    mostrarCargando = true,
  } = {}) => {
    if (mostrarCargando) setCargando(true);
    setError("");
    try {
      const [data, cupoData] = await Promise.all([
        obtenerMisOrdenes(page, TAMANO_PAGINA),
        obtenerCupoOrdenes().catch(() => null),
      ]);

      if (Array.isArray(data)) {
        setOrdenes(data);
        setTotalPaginas(data.length > 0 ? 1 : 0);
        setTotalElementos(data.length);
      } else {
        const listaOrdenes = Array.isArray(data?.content) ? data.content : [];
        setOrdenes(listaOrdenes);
        setTotalPaginas(data?.totalPages ?? (listaOrdenes.length > 0 ? 1 : 0));
        setTotalElementos(data?.totalElements ?? listaOrdenes.length);
      }

      if (cupoData !== null) {
        setCupo(normalizarCupo(cupoData));
      }
    } catch (err) {
      console.error("Error al obtener órdenes del usuario:", err);
      setError(
        err?.response?.data?.message ||
          "No se pudieron cargar tus solicitudes de préstamo."
      );
    } finally {
      if (mostrarCargando) setCargando(false);
    }
  };

  useEffect(() => {
    cargarOrdenes({ page: pagina });
  }, [pagina]);

  const handleDevolver = async (orden) => {
    const id = orden?.id;
    if (!id) return;

    setError("");
    setMensaje("");
    setDevolviendoId(id);
    try {
      await devolverOrden(id);
      setMensaje(
        `Devolución registrada para la solicitud #${id}. Se reintegró el ejemplar y se liberó cupo.`
      );
      await cargarOrdenes({ page: pagina, mostrarCargando: false });
    } catch (err) {
      console.error("Error al devolver solicitud:", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo registrar la devolución de la solicitud."
      );
    } finally {
      setDevolviendoId(null);
    }
  };

  const irAPagina = (nuevaPagina) => {
    if (
      nuevaPagina < 0 ||
      (totalPaginas > 0 && nuevaPagina >= totalPaginas) ||
      cargando
    ) {
      return;
    }
    setPagina(nuevaPagina);
  };

  return (
    <section className="mis-solicitudes-container">
      <div className="mis-solicitudes-header">
        <span className="mis-solicitudes-kicker">CUENTA DE SOCIO</span>
        <h1>Mis Solicitudes</h1>
        <p>
          Consultá el estado, el plazo de 14 días en sede y registrá la
          devolución de tus obras prestadas.
        </p>
      </div>

      <div className="mis-solicitudes-toolbar">
        <span className="mis-solicitudes-counter">
          Solicitudes realizadas: <strong>{totalElementos}</strong>
        </span>
        <span className="mis-solicitudes-counter">
          Cupo disponible: <strong>{cupo.disponibles}</strong> de {cupo.maximo}{" "}
          ({cupo.activos} activos)
        </span>
        <button
          type="button"
          onClick={() => cargarOrdenes({ page: pagina })}
          className="mis-solicitudes-btn"
          disabled={cargando || devolviendoId !== null}
        >
          Actualizar
        </button>
      </div>

      {mensaje && <div className="mis-solicitudes-success">{mensaje}</div>}
      {error && <div className="mis-solicitudes-error">{error}</div>}

      {cargando ? (
        <div className="mis-solicitudes-empty">Cargando tus solicitudes...</div>
      ) : (
        <>
          <div className="mis-solicitudes-tabla-wrap">
            <table className="mis-solicitudes-tabla">
              <thead>
                <tr>
                  <th>Solicitud</th>
                  <th>Fecha</th>
                  <th>Obras</th>
                  <th>Plazo / Devolución</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {ordenes.length > 0 ? (
                  ordenes.map((orden, index) => {
                    const estado = obtenerEstado(orden);
                    const esAprobada = estado === "APROBADA";
                    const estaDevolviendo = devolviendoId === orden.id;

                    return (
                     <tr key={`${orden.id ?? "sin-id"}-${orden.libroId ?? orden.tituloLibro ?? index}-${index}`}>
                        <td className="mis-solicitudes-ref">
                          #{orden.id ?? index + 1}
                        </td>
                        <td>{obtenerFechaCreacion(orden)}</td>
                        <td>{obtenerObras(orden)}</td>
                        <td>{obtenerVencimiento(orden)}</td>
                        <td>
                          <span
                            className={`mis-solicitudes-estado estado-${estado.toLowerCase()}`}
                          >
                            {estado}
                          </span>
                        </td>
                        <td>
                          {esAprobada ? (
                            <button
                              type="button"
                              onClick={() => handleDevolver(orden)}
                              disabled={estaDevolviendo || devolviendoId !== null}
                              className="mis-solicitudes-btn mis-solicitudes-btn-devolver"
                            >
                              {estaDevolviendo ? "Devolviendo..." : "Devolver"}
                            </button>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="mis-solicitudes-empty">
                      Todavía no realizaste ninguna solicitud de préstamo.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPaginas > 1 && (
            <div className="mis-solicitudes-paginacion">
              <button
                type="button"
                onClick={() => irAPagina(pagina - 1)}
                disabled={pagina <= 0 || cargando || devolviendoId !== null}
                className="mis-solicitudes-btn"
              >
                Anterior
              </button>

              <span className="mis-solicitudes-counter">
                Página <strong>{pagina + 1}</strong> de{" "}
                <strong>{totalPaginas}</strong>
              </span>

              <button
                type="button"
                onClick={() => irAPagina(pagina + 1)}
                disabled={
                  pagina + 1 >= totalPaginas ||
                  cargando ||
                  devolviendoId !== null
                }
                className="mis-solicitudes-btn"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}