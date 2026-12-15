
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  reactivateProduct,
} from "../services/api";

import { getUserRole } from "../services/auth";
import Navbar from "../components/Navbar";
import ProductForm from "../components/ProductForm";

function Products() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [userRole] = useState(getUserRole());
  const isAdmin = userRole === "Admin";

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const isActive = product.isActive ?? product.IsActive;

    if (filter === "active") return isActive === true;
    if (filter === "inactive") return isActive === false;

    return true;
  });

  const totalPages = Math.ceil(
    filteredProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  const firstProduct =
    filteredProducts.length === 0 ? 0 : startIndex + 1;

  const lastProduct = Math.min(
    startIndex + productsPerPage,
    filteredProducts.length
  );

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }

    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      setError(error.message || "Error al cargar los productos");
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const openCreateModal = () => {
    if (!isAdmin) return;

    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleCreate = async (product) => {
    if (!isAdmin) return;

    try {
      await createProduct(product);
      await loadProducts();

      setCurrentPage(1);
      setFilter("all");
      setIsModalOpen(false);

      toast.success("Producto creado correctamente.");
    } catch (error) {
      toast.error(error.message || "No se pudo crear el producto.");
      throw error;
    }
  };

  const openEditModal = (product) => {
    if (!isAdmin) return;

    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleUpdate = async (product) => {
    if (!isAdmin) return;

    try {
      const id = editingProduct.id ?? editingProduct.Id;

      await updateProduct(id, product);
      await loadProducts();

      setIsModalOpen(false);
      setEditingProduct(null);

      toast.success("Producto actualizado correctamente.");
    } catch (error) {
      toast.error(error.message || "No se pudo actualizar el producto.");
      throw error;
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;

    const confirmDelete = window.confirm(
      "¿Estás seguro de que deseas desactivar este producto?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await deleteProduct(id);
      await loadProducts();

      toast.success("Producto desactivado correctamente.");
    } catch (error) {
      toast.error(error.message || "Error al desactivar el producto");
    }
  };

  const handleReactivate = async (id) => {
    if (!isAdmin) return;

    const confirmReactivate = window.confirm(
      "¿Estás seguro de que deseas reactivar este producto?"
    );

    if (!confirmReactivate) return;

    try {
      setError("");

      await reactivateProduct(id);
      await loadProducts();

      toast.success("Producto reactivado correctamente.");
    } catch (error) {
      toast.error(error.message || "Error al reactivar el producto");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 lg:flex-row">

      {/* Navbar */}
      <Navbar />

      {/* Contenido principal */}
      <main className="w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto w-full max-w-7xl">

          {/* Encabezado */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Productos
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {isAdmin
                  ? "Administra los productos de tu inventario."
                  : "Consulta los productos de tu inventario."}
              </p>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={openCreateModal}
                className="w-full shrink-0 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 sm:w-auto"
              >
                + Nuevo producto
              </button>
            )}
          </div>

          {/* Filtros */}
          <div className="mb-5 flex flex-wrap gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleFilterChange("all")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === "all"
                  ? "bg-blue-700 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Todos
            </button>

            <button
              type="button"
              onClick={() => handleFilterChange("active")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === "active"
                  ? "bg-green-600 text-white"
                  : "bg-green-100 text-green-700 hover:bg-green-200"
              }`}
            >
              Activos
            </button>

            <button
              type="button"
              onClick={() => handleFilterChange("inactive")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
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
            <div className="mb-5 flex flex-col gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>

              <button
                type="button"
                onClick={loadProducts}
                className="font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* Tabla */}
          <div className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                  <tr>
                    <th className="whitespace-nowrap px-6 py-4">ID</th>
                    <th className="px-6 py-4">Producto</th>
                    <th className="whitespace-nowrap px-6 py-4">Precio</th>
                    <th className="whitespace-nowrap px-6 py-4">Stock</th>
                    <th className="whitespace-nowrap px-6 py-4">Estado</th>
                    <th className="whitespace-nowrap px-6 py-4">Fecha</th>

                    {isAdmin && (
                      <th className="whitespace-nowrap px-6 py-4 text-center">
                        Acciones
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={isAdmin ? 7 : 6}
                        className="px-6 py-10 text-center"
                      >
                        Cargando productos...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isAdmin ? 7 : 6}
                        className="px-6 py-10 text-center"
                      >
                        No hay productos para mostrar.
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map((product) => {
                      const id = product.id ?? product.Id;
                      const active = product.isActive ?? product.IsActive;
                      const createdAt = product.createdAt ?? product.CreatedAt;

                      return (
                        <tr
                          key={id}
                          className="border-b border-gray-100 transition hover:bg-gray-50"
                        >
                          <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                            {id}
                          </td>

                          <td className="min-w-[200px] px-6 py-4">
                            <div className="font-semibold text-gray-900">
                              {product.name ?? product.Name}
                            </div>

                            <div className="mt-1 max-w-xs truncate text-xs text-gray-500">
                              {product.description ?? product.Description ?? "Sin descripción"}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                            ${Number(product.price ?? product.Price).toFixed(2)}
                          </td>

                          <td className="px-6 py-4">
                            {product.stock ?? product.Stock}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4">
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

                          <td className="whitespace-nowrap px-6 py-4">
                            {createdAt
                              ? new Date(createdAt).toLocaleDateString()
                              : "—"}
                          </td>

                          {isAdmin && (
                            <td className="whitespace-nowrap px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(product)}
                                  className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-200"
                                >
                                  Editar
                                </button>

                                {active ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(id)}
                                    className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-200"
                                  >
                                    Desactivar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleReactivate(id)}
                                    className="rounded-lg bg-green-100 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-200"
                                  >
                                    Reactivar
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {!loading && filteredProducts.length > 0 && (
              <div className="flex flex-col gap-4 border-t border-gray-200 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">

                <p className="text-center text-sm text-gray-500 lg:text-left">
                  Mostrando{" "}
                  <span className="font-medium text-gray-800">
                    {firstProduct}-{lastProduct}
                  </span>{" "}
                  de{" "}
                  <span className="font-medium text-gray-800">
                    {filteredProducts.length}
                  </span>{" "}
                  productos
                </p>

                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((prev) => prev - 1)}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Anterior
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`rounded-lg px-3 py-2 text-sm font-medium ${
                          currentPage === page
                            ? "bg-blue-700 text-white"
                            : "border border-gray-300 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modal para crear y editar */}
        {isAdmin && isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-4"
            onClick={closeModal}
          >
            <div
              className="relative my-auto w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar formulario"
                className="absolute right-3 top-3 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>

              <ProductForm
                key={editingProduct?.id ?? editingProduct?.Id ?? "new"}
                onSubmit={editingProduct ? handleUpdate : handleCreate}
                initialData={editingProduct}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Products;
