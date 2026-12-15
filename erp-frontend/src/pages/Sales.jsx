
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getSales,
  createSale,
  getSaleById,
  cancelSale
} from "../services/api";

import { getUserRole } from "../services/auth";
import Navbar from "../components/Navbar";
import SaleForm from "../components/SaleForm";

// Convertir una fecha al formato YYYY-MM-DD para los filtros
const getDateKey = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function Sales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  // Estados para consultar el detalle
  const [showDetails, setShowDetails] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailError, setDetailError] = useState("");

  // Rol del usuario
  const [userRole] = useState(getUserRole());
  const [cancellingId, setCancellingId] = useState(null);

  // Estados para búsqueda y filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Estado para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Permisos según el rol
  const canCreateSale =
    userRole === "Admin" || userRole === "Seller";

  const canCancelSale = userRole === "Admin";

  useEffect(() => {
    loadSales();
  }, []);

  // Reiniciar la página cuando cambien los filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, startDate, endDate]);

  // Cargar historial de ventas
  const loadSales = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSales();
      setSales(data);
    } catch (err) {
      setError(err.message || "Error al cargar las ventas");
    } finally {
      setLoading(false);
    }
  };

  // Filtrar ventas
  const filteredSales = sales.filter((sale) => {
    const id = sale.id ?? sale.Id;

    const customer = sale.customer ?? sale.Customer ?? "";

    const isCancelled =
      sale.isCancelled ?? sale.IsCancelled;

    const saleDate = getDateKey(sale.date ?? sale.Date);

    // Buscar por ID o nombre del cliente
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      String(id).includes(search) ||
      String(customer).toLowerCase().includes(search);

    // Filtrar por estado
    let matchesStatus = true;

    if (statusFilter === "completed") {
      matchesStatus = !isCancelled;
    }

    if (statusFilter === "cancelled") {
      matchesStatus = isCancelled;
    }

    // Filtrar por fecha inicial
    const matchesStartDate =
      !startDate || (saleDate && saleDate >= startDate);

    // Filtrar por fecha final
    const matchesEndDate =
      !endDate || (saleDate && saleDate <= endDate);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  // Calcular paginación
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSales.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedSales = filteredSales.slice(
    startIndex,
    startIndex + pageSize
  );

  // Mantener la página dentro del rango disponible
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Registrar nueva venta
  const handleCreateSale = async (saleData) => {
    if (!canCreateSale) return;

    try {
      await createSale(saleData);

      setShowForm(false);
      await loadSales();

      toast.success("La venta se registró correctamente.");
    } catch (err) {
      toast.error(err.message || "No se pudo registrar la venta.");
      throw err;
    }
  };

  // Consultar detalle de una venta
  const handleViewDetails = async (id) => {
    try {
      setShowDetails(true);
      setSelectedSale(null);
      setDetailError("");
      setLoadingDetails(true);

      const data = await getSaleById(id);
      setSelectedSale(data);
    } catch (err) {
      const message =
        err.message || "Error al consultar el detalle de la venta.";

      setDetailError(message);
      toast.error(message);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Cancelar una venta
  const handleCancelSale = async (id) => {
    if (!canCancelSale) return;

    const confirmed = window.confirm(
      "¿Estás seguro de que deseas cancelar esta venta? El inventario será restaurado."
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);
      setError("");

      await cancelSale(id);
      await loadSales();

      toast.success(`La venta #${id} fue cancelada correctamente.`);
    } catch (err) {
      const message = err.message || "No se pudo cancelar la venta.";

      setError(message);
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };

  // Limpiar filtros
  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedSale(null);
    setDetailError("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 lg:flex-row">
      <Navbar />

      <main className="min-w-0 w-full flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-7xl">

          {/* ENCABEZADO */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Ventas
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Administración y consulta de ventas.
              </p>
            </div>

            {canCreateSale && (
              <button
                onClick={() => {
                  setShowForm(true);
                  setError("");
                }}
                className="w-full rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 sm:w-auto"
              >
                + Nueva venta
              </button>
            )}
          </div>

          {/* FORMULARIO DE VENTA */}
          {canCreateSale && showForm && (
            <div className="mb-6 rounded-xl bg-white p-4 shadow-sm sm:mb-8 sm:p-6">

              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-800">
                  Nueva venta
                </h2>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-sm font-medium text-gray-500 hover:text-gray-800"
                >
                  Cerrar
                </button>
              </div>

              <SaleForm onSubmit={handleCreateSale} />

            </div>
          )}

          {/* HISTORIAL DE VENTAS */}
          <div className="overflow-hidden rounded-xl bg-white shadow-sm">

            <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
              <h2 className="text-lg font-semibold text-gray-800">
                Historial de ventas
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Consulta, busca y filtra las ventas registradas.
              </p>
            </div>

            {/* BUSCADOR Y FILTROS */}
            <div className="space-y-5 border-b border-gray-200 p-4 sm:p-6">

              {/* BUSCADOR */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Buscar venta
                </label>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por número de venta o nombre del cliente..."
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              {/* FILTRO DE ESTADO */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Estado de la venta
                </label>

                <div className="flex flex-wrap gap-2">

                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`rounded-lg px-4 py-2 text-sm font-medium ${
                      statusFilter === "all"
                        ? "bg-blue-700 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Todas
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatusFilter("completed")}
                    className={`rounded-lg px-4 py-2 text-sm font-medium ${
                      statusFilter === "completed"
                        ? "bg-green-600 text-white"
                        : "bg-green-100 text-green-700 hover:bg-green-200"
                    }`}
                  >
                    Completadas
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatusFilter("cancelled")}
                    className={`rounded-lg px-4 py-2 text-sm font-medium ${
                      statusFilter === "cancelled"
                        ? "bg-red-600 text-white"
                        : "bg-red-100 text-red-700 hover:bg-red-200"
                    }`}
                  >
                    Canceladas
                  </button>

                </div>
              </div>

              {/* FILTRO POR FECHAS */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Filtrar por fechas
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-1 block text-xs text-gray-500">
                      Desde
                    </label>

                    <input
                      type="date"
                      value={startDate}
                      max={endDate || undefined}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-gray-500">
                      Hasta
                    </label>

                    <input
                      type="date"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                </div>
              </div>

              {/* RESULTADOS Y LIMPIAR */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                <p className="text-sm text-gray-500">
                  Resultados encontrados:{" "}
                  <span className="font-semibold text-gray-800">
                    {filteredSales.length}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-left text-sm font-medium text-blue-700 hover:text-blue-900"
                >
                  Limpiar filtros
                </button>

              </div>
            </div>

            {/* MENSAJE DE ERROR */}
            {error && (
              <div className="m-4 rounded-lg bg-red-100 p-4 text-sm text-red-700 sm:m-6">
                {error}
              </div>
            )}

            {/* TABLA */}
            {loading ? (
              <div className="p-8 text-center text-gray-500">
                Cargando ventas...
              </div>
            ) : filteredSales.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No se encontraron ventas con los filtros seleccionados.
              </div>
            ) : (
              <>
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">

                    <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                      <tr>
                        <th className="px-6 py-4">ID</th>
                        <th className="px-6 py-4">Fecha</th>
                        <th className="px-6 py-4">Cliente</th>
                        <th className="px-6 py-4">Total</th>
                        <th className="px-6 py-4">Estado</th>
                        <th className="px-6 py-4 text-center">
                          Acciones
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {paginatedSales.map((sale) => {
                        const id = sale.id ?? sale.Id;

                        const isCancelled =
                          sale.isCancelled ?? sale.IsCancelled;

                        const saleDate = sale.date ?? sale.Date;

                        return (
                          <tr key={id} className="hover:bg-gray-50">

                            <td className="px-6 py-4 font-medium text-gray-800">
                              #{id}
                            </td>

                            <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                              {saleDate
                                ? new Date(saleDate).toLocaleDateString()
                                : "—"}
                            </td>

                            <td className="px-6 py-4 text-gray-700">
                              {sale.customer ?? sale.Customer}
                            </td>

                            <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-800">
                              C$ {Number(
                                sale.total ?? sale.Total
                              ).toFixed(2)}
                            </td>

                            <td className="px-6 py-4">
                              {isCancelled ? (
                                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                                  Cancelada
                                </span>
                              ) : (
                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                  Completada
                                </span>
                              )}
                            </td>

                            {/* ACCIONES */}
                            <td className="px-6 py-4 text-center">
                              <div className="flex items-center justify-center gap-3">

                                <button
                                  type="button"
                                  onClick={() => handleViewDetails(id)}
                                  className="whitespace-nowrap font-medium text-blue-700 hover:text-blue-900"
                                >
                                  Ver detalle
                                </button>

                                {canCancelSale && !isCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelSale(id)}
                                    disabled={cancellingId === id}
                                    className="whitespace-nowrap font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                                  >
                                    {cancellingId === id
                                      ? "Cancelando..."
                                      : "Cancelar"}
                                  </button>
                                )}

                              </div>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>

                  </table>
                </div>

                {/* PAGINACIÓN */}
                <div className="flex flex-col justify-between gap-4 border-t border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:px-6">

                  <p className="text-sm text-gray-500">
                    Mostrando{" "}
                    <span className="font-medium text-gray-800">
                      {startIndex + 1}
                    </span>
                    {" "}a{" "}
                    <span className="font-medium text-gray-800">
                      {Math.min(
                        startIndex + pageSize,
                        filteredSales.length
                      )}
                    </span>
                    {" "}de{" "}
                    <span className="font-medium text-gray-800">
                      {filteredSales.length}
                    </span>
                    {" "}ventas
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">

                    <button
                      type="button"
                      onClick={() => setCurrentPage((prev) => prev - 1)}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Anterior
                    </button>

                    <span className="px-2 text-sm text-gray-600">
                      Página {currentPage} de {totalPages}
                    </span>

                    <button
                      type="button"
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Siguiente
                    </button>

                  </div>
                </div>
              </>
            )}
          </div>

          {/* MODAL: DETALLE DE VENTA */}
          {showDetails && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4">

              <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

                {/* ENCABEZADO */}
                <div className="flex items-center justify-between border-b border-gray-200 px-4 py-5 sm:px-6">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Detalle de venta
                  </h2>

                  <button
                    type="button"
                    onClick={closeDetails}
                    className="text-2xl text-gray-400 hover:text-gray-700"
                  >
                    &times;
                  </button>
                </div>

                {/* CONTENIDO */}
                <div className="p-4 sm:p-6">

                  {loadingDetails ? (
                    <div className="py-10 text-center text-gray-500">
                      Cargando detalle de la venta...
                    </div>
                  ) : detailError ? (
                    <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
                      {detailError}
                    </div>
                  ) : selectedSale && (
                    <>
                      {/* INFORMACIÓN GENERAL */}
                      <div className="mb-6 grid grid-cols-1 gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-3">

                        <div>
                          <p className="text-xs font-medium uppercase text-gray-500">
                            Venta
                          </p>

                          <p className="mt-1 font-semibold text-gray-800">
                            #{selectedSale.id ?? selectedSale.Id}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-medium uppercase text-gray-500">
                            Cliente
                          </p>

                          <p className="mt-1 font-semibold text-gray-800">
                            {selectedSale.customer ?? selectedSale.Customer}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-medium uppercase text-gray-500">
                            Fecha
                          </p>

                          <p className="mt-1 font-semibold text-gray-800">
                            {new Date(
                              selectedSale.date ?? selectedSale.Date
                            ).toLocaleDateString()}
                          </p>
                        </div>

                      </div>

                      {/* ESTADO */}
                      <div className="mb-6">
                        <p className="mb-2 text-xs font-medium uppercase text-gray-500">
                          Estado de la venta
                        </p>

                        {(selectedSale.isCancelled ?? selectedSale.IsCancelled) ? (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                            Cancelada
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                            Completada
                          </span>
                        )}
                      </div>

                      {/* PRODUCTOS */}
                      <h3 className="mb-3 text-base font-semibold text-gray-800">
                        Productos vendidos
                      </h3>

                      <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="w-full min-w-[550px] text-left text-sm">

                          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                            <tr>
                              <th className="px-4 py-3">Producto</th>
                              <th className="px-4 py-3">Precio</th>
                              <th className="px-4 py-3">Cantidad</th>
                              <th className="px-4 py-3">Subtotal</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {(selectedSale.details ?? selectedSale.Details ?? []).map((detail, index) => (
                              <tr key={detail.id ?? detail.Id ?? index}>

                                <td className="px-4 py-3 text-gray-800">
                                  {detail.product ?? detail.Product}
                                </td>

                                <td className="px-4 py-3 text-gray-600">
                                  C$ {Number(
                                    detail.unitPrice ?? detail.UnitPrice
                                  ).toFixed(2)}
                                </td>

                                <td className="px-4 py-3 text-gray-600">
                                  {detail.quantity ?? detail.Quantity}
                                </td>

                                <td className="px-4 py-3 font-medium text-gray-800">
                                  C$ {Number(
                                    detail.subTotal ?? detail.SubTotal
                                  ).toFixed(2)}
                                </td>

                              </tr>
                            ))}
                          </tbody>

                        </table>
                      </div>

                      {/* TOTAL */}
                      <div className="mt-6 flex flex-col justify-between gap-2 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center">
                        <span className="font-semibold text-gray-800">
                          Total de la venta
                        </span>

                        <span className="text-xl font-bold text-gray-900">
                          C$ {Number(
                            selectedSale.total ?? selectedSale.Total
                          ).toFixed(2)}
                        </span>
                      </div>
                    </>
                  )}

                </div>

                {/* PIE DEL MODAL */}
                <div className="flex justify-end border-t border-gray-200 px-4 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={closeDetails}
                    className="rounded-lg bg-gray-200 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
                  >
                    Cerrar
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default Sales;
