
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  reactivateCustomer,
} from "../services/api";

import { getUserRole } from "../services/auth";
import Navbar from "../components/Navbar";
import CustomerForm from "../components/CustomerForm";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  // Estados de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const customersPerPage = 10;

  const userRole = getUserRole();

  const canManage = userRole === "Admin" || userRole === "Seller";
  const isAdmin = userRole === "Admin";

  useEffect(() => {
    loadCustomers();
  }, []);

  // Filtrar clientes
  const filteredCustomers = customers.filter((customer) => {
    const isActive = customer.isActive ?? customer.IsActive;

    if (filter === "active") return isActive === true;
    if (filter === "inactive") return isActive === false;

    return true;
  });

  // Calcular páginas
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / customersPerPage)
  );

  // Obtener clientes de la página actual
  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;

  const currentCustomers = filteredCustomers.slice(
    indexOfFirstCustomer,
    indexOfLastCustomer
  );

  // Ajustar página si cambia la cantidad de clientes
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Cambiar filtro y regresar a la primera página
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  // Obtener clientes
  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      setError(error.message || "Error al cargar los clientes");
    } finally {
      setLoading(false);
    }
  };

  // Abrir modal para registrar
  const openCreateModal = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  // Registrar cliente
  const handleCreate = async (customer) => {
    try {
      await createCustomer(customer);
      await loadCustomers();

      setCurrentPage(1);
      setIsModalOpen(false);

      toast.success("Cliente creado correctamente.");
    } catch (error) {
      toast.error(error.message || "No se pudo crear el cliente.");
      throw error;
    }
  };

  // Abrir modal para editar
  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  // Actualizar cliente
  const handleUpdate = async (customer) => {
    try {
      await updateCustomer(editingCustomer.id ?? editingCustomer.Id, customer);
      await loadCustomers();

      setIsModalOpen(false);
      setEditingCustomer(null);

      toast.success("Cliente actualizado correctamente.");
    } catch (error) {
      toast.error(error.message || "No se pudo actualizar el cliente.");
      throw error;
    }
  };

  // Desactivar cliente
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "¿Estás seguro de que deseas desactivar este cliente?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await deleteCustomer(id);
      await loadCustomers();

      toast.success("Cliente desactivado correctamente.");
    } catch (error) {
      toast.error(error.message || "Error al desactivar el cliente");
    }
  };

  // Reactivar cliente
  const handleReactivate = async (id) => {
    const confirmReactivate = window.confirm(
      "¿Estás seguro de que deseas reactivar este cliente?"
    );

    if (!confirmReactivate) return;

    try {
      setError("");

      await reactivateCustomer(id);
      await loadCustomers();

      toast.success("Cliente reactivado correctamente.");
    } catch (error) {
      toast.error(error.message || "Error al reactivar el cliente");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Menú lateral */}
      <Navbar />

      {/* Contenido principal */}
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">

        {/* Encabezado */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Clientes
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Administra los clientes de tu empresa.
            </p>
          </div>

          {/* Solo Admin y Seller pueden crear */}
          {canManage && (
            <button
              onClick={openCreateModal}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              + Nuevo cliente
            </button>
          )}
        </div>

        {/* Filtros */}
        <div className="mb-5 flex flex-wrap gap-3">
          <button
            onClick={() => handleFilterChange("all")}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              filter === "all"
                ? "bg-blue-700 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Todos
          </button>

          <button
            onClick={() => handleFilterChange("active")}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              filter === "active"
                ? "bg-green-600 text-white"
                : "bg-green-100 text-green-700 hover:bg-green-200"
            }`}
          >
            Activos
          </button>

          <button
            onClick={() => handleFilterChange("inactive")}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              filter === "inactive"
                ? "bg-red-600 text-white"
                : "bg-red-100 text-red-700 hover:bg-red-200"
            }`}
          >
            Inactivos
          </button>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Tabla */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">

              <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Nombre completo</th>
                  <th className="px-6 py-4">Correo</th>
                  <th className="px-6 py-4">Teléfono</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-center">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center">
                      Cargando clientes...
                    </td>
                  </tr>
                ) : currentCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center">
                      No hay clientes para mostrar.
                    </td>
                  </tr>
                ) : (
                  currentCustomers.map((customer) => {
                    const id = customer.id ?? customer.Id;
                    const active = customer.isActive ?? customer.IsActive;

                    return (
                      <tr
                        key={id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {id}
                        </td>

                        <td className="px-6 py-4 font-semibold text-gray-900">
                          {customer.fullName ?? customer.FullName}
                        </td>

                        <td className="px-6 py-4">
                          {customer.email ?? customer.Email ?? "—"}
                        </td>

                        <td className="px-6 py-4">
                          {customer.phone ?? customer.Phone ?? "—"}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              active
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {active ? "Activo" : "Inactivo"}
                          </span>
                        </td>

                        {/* Acciones según el rol */}
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">

                            {canManage && (
                              <>
                                <button
                                  onClick={() => openEditModal(customer)}
                                  className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-200"
                                >
                                  Editar
                                </button>

                                {active ? (
                                  <button
                                    onClick={() => handleDelete(id)}
                                    className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-200"
                                  >
                                    Desactivar
                                  </button>
                                ) : (
                                  isAdmin && (
                                    <button
                                      onClick={() => handleReactivate(id)}
                                      className="rounded-lg bg-green-100 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-200"
                                    >
                                      Reactivar
                                    </button>
                                  )
                                )}
                              </>
                            )}

                            {!canManage && (
                              <span className="text-xs text-gray-400">
                                Solo consulta
                              </span>
                            )}

                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

            </table>
          </div>

          {/* Paginación */}
          {!loading && filteredCustomers.length > 0 && (
            <div className="flex flex-col gap-4 border-t border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-sm text-gray-600">
                Mostrando{" "}
                <span className="font-medium text-gray-900">
                  {indexOfFirstCustomer + 1}
                </span>
                {" "}a{" "}
                <span className="font-medium text-gray-900">
                  {Math.min(indexOfLastCustomer, filteredCustomers.length)}
                </span>
                {" "}de{" "}
                <span className="font-medium text-gray-900">
                  {filteredCustomers.length}
                </span>
                {" "}clientes
              </p>

              <div className="flex items-center justify-center gap-2">

                <button
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Anterior
                </button>

                <span className="px-3 text-sm font-medium text-gray-700">
                  Página {currentPage} de {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                </button>

              </div>
            </div>
          )}
        </div>

        {/* Modal para crear y editar */}
        {isModalOpen && canManage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
            onClick={() => {
              setIsModalOpen(false);
              setEditingCustomer(null);
            }}
          >
            <div
              className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingCustomer(null);
                }}
                className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>

              <CustomerForm
                key={editingCustomer?.id ?? editingCustomer?.Id ?? "new"}
                onSubmit={editingCustomer ? handleUpdate : handleCreate}
                initialData={editingCustomer}
              />
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default Customers;

