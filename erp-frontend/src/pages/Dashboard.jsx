
import { useEffect, useState } from "react";
import { getProducts } from "../services/api";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      setError("");
    } catch (err) {
      setError("Error al cargar productos");
    } finally {
      setLoading(false);
    }
  };

  const activeProducts = products.filter((p) => p.isActive);
  const inactiveProducts = products.filter((p) => !p.isActive);

  const totalStock = products.reduce(
    (total, p) => total + Number(p.stock || 0),
    0
  );

  const stats = [
    {
      title: "Total de productos",
      value: products.length,
      description: "Productos registrados",
      icon: "📦",
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Productos activos",
      value: activeProducts.length,
      description: "Disponibles en el catálogo",
      icon: "✅",
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Productos desactivados",
      value: inactiveProducts.length,
      description: "Productos inactivos",
      icon: "🚫",
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Unidades en inventario",
      value: totalStock,
      description: "Existencias registradas",
      icon: "📊",
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 lg:flex-row">

      {/* Navbar */}
      <Navbar />

      {/* Contenido principal */}
      <main className="w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto w-full max-w-7xl">

          {/* Bienvenida */}
          <div className="mb-6 rounded-2xl bg-gradient-to-r from-gray-900 to-gray-700 p-5 text-white shadow-lg sm:mb-8 sm:p-8">
            <p className="mb-2 text-xs font-medium text-gray-300 sm:text-sm">
              PANEL DE CONTROL
            </p>

            <h1 className="text-2xl font-bold sm:text-3xl">
              ¡Bienvenido a tu ERP!
            </h1>

            <p className="mt-2 text-sm text-gray-300 sm:text-base">
              Aquí puedes consultar el estado general de tu sistema.
            </p>
          </div>

          {/* Estadísticas */}
          {loading ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <p className="text-gray-500">Cargando información...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
              {error}
              <button
                onClick={loadProducts}
                className="ml-3 font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:mb-8 xl:grid-cols-4 xl:gap-5">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="min-w-0 rounded-xl bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-500">
                          {stat.title}
                        </p>

                        <h2 className="mt-2 text-3xl font-bold text-gray-800">
                          {stat.value.toLocaleString("es-NI")}
                        </h2>
                      </div>

                      <div
                        className={`shrink-0 rounded-xl p-3 text-2xl sm:p-4 ${stat.color}`}
                      >
                        {stat.icon}
                      </div>
                    </div>

                    <p className="mt-4 text-xs text-gray-400">
                      {stat.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Productos del catálogo */}
              <div className="min-w-0 overflow-hidden rounded-xl bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:p-6 md:flex-row md:items-center">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Productos del catálogo
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Consulta los productos registrados en tu sistema.
                    </p>
                  </div>

                  <button
                    onClick={() => navigate("/products")}
                    className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 md:w-auto"
                  >
                    Ver todos los productos
                  </button>
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Producto</th>
                        <th className="px-6 py-4">Precio</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4">Estado</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {products.length === 0 ? (
                        <tr>
                          <td
                            colSpan="4"
                            className="px-6 py-10 text-center text-gray-500"
                          >
                            No hay productos registrados.
                          </td>
                        </tr>
                      ) : (
                        products.slice(0, 5).map((product) => (
                          <tr
                            key={product.id}
                            className="transition hover:bg-gray-50"
                          >
                            <td className="px-6 py-4 font-medium text-gray-800">
                              {product.name}
                            </td>

                            <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                              ${Number(product.price).toFixed(2)}
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                              {product.stock}
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                  product.isActive
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {product.isActive ? "Activo" : "Desactivado"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {products.length > 5 && (
                  <div className="border-t border-gray-100 p-4 text-center">
                    <button
                      onClick={() => navigate("/products")}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Ver catálogo completo →
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
