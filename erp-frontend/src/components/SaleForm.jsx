
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getCustomers, getProducts } from "../services/api";

function SaleForm({ onSubmit }) {
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);

    const [customerId, setCustomerId] = useState("");
    const [productId, setProductId] = useState("");
    const [quantity, setQuantity] = useState("1");

    const [items, setItems] = useState([]);

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");

    // Cargar clientes y productos
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

                const [customersData, productsData] = await Promise.all([
                    getCustomers(),
                    getProducts()
                ]);

                const activeCustomers = customersData.filter(
                    c => c.isActive ?? c.IsActive
                );

                const sortedCustomers = [...activeCustomers].sort((a, b) => {
                    const nameA = (a.fullName ?? a.FullName ?? "").toLowerCase();
                    const nameB = (b.fullName ?? b.FullName ?? "").toLowerCase();

                    if (nameA === "cliente general") return -1;
                    if (nameB === "cliente general") return 1;

                    return nameA.localeCompare(nameB);
                });

                setCustomers(sortedCustomers);

                setProducts(
                    productsData.filter(p => p.isActive ?? p.IsActive)
                );
            } catch (error) {
                setSubmitError(error.message || "Error al cargar los datos.");
                toast.error(error.message || "Error al cargar clientes y productos.");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // Obtener producto seleccionado
    const selectedProduct = products.find(
        p => String(p.id ?? p.Id) === productId
    );

    // Calcular total
    const total = items.reduce(
        (sum, item) => sum + item.subTotal,
        0
    );

    // Agregar producto a la venta
    const handleAddProduct = () => {
        setErrors({});
        setSubmitError("");

        if (!productId) {
            setErrors({ product: "Selecciona un producto." });
            toast.warning("Selecciona un producto.");
            return;
        }

        const quantityNumber = Number(quantity);

        if (!Number.isInteger(quantityNumber) || quantityNumber <= 0) {
            setErrors({ quantity: "La cantidad debe ser mayor que cero." });
            toast.warning("La cantidad debe ser un número entero mayor que cero.");
            return;
        }

        const product = selectedProduct;

        if (!product) {
            setErrors({ product: "El producto seleccionado no es válido." });
            toast.error("El producto seleccionado no es válido.");
            return;
        }

        const stock = Number(product.stock ?? product.Stock);

        if (quantityNumber > stock) {
            setErrors({
                quantity: `Solo hay ${stock} unidades disponibles.`
            });
            toast.warning(`Solo hay ${stock} unidades disponibles.`);
            return;
        }

        const existingItem = items.find(
            item => item.productId === Number(productId)
        );

        if (existingItem) {
            setErrors({
                product: "Este producto ya está agregado a la venta."
            });
            toast.warning("Este producto ya está agregado a la venta.");
            return;
        }

        const price = Number(product.price ?? product.Price);

        setItems(prevItems => [
            ...prevItems,
            {
                productId: Number(productId),
                name: product.name ?? product.Name,
                price,
                quantity: quantityNumber,
                subTotal: price * quantityNumber
            }
        ]);

        setProductId("");
        setQuantity("1");
        setErrors({});

        toast.success("Producto agregado a la venta.");
    };

    // Eliminar producto de la venta
    const handleRemoveProduct = (id) => {
        setItems(prevItems =>
            prevItems.filter(item => item.productId !== id)
        );

        toast.info("Producto eliminado de la venta.");
    };

    // Registrar venta
    const handleSubmit = async (e) => {
        e.preventDefault();

        setErrors({});
        setSubmitError("");

        const newErrors = {};

        if (!customerId) {
            newErrors.customer = "Selecciona un cliente.";
        }

        if (items.length === 0) {
            newErrors.items = "Agrega al menos un producto.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast.warning("Completa los datos necesarios para registrar la venta.");
            return;
        }

        try {
            const sale = {
                customerId: Number(customerId),
                items: items.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity
                }))
            };

            await onSubmit(sale);

            setCustomerId("");
            setProductId("");
            setQuantity("1");
            setItems([]);
            setErrors({});
        } catch (error) {
            setSubmitError(error.message || "No se pudo registrar la venta.");
        }
    };

    const inputClass =
        "block w-full min-w-0 rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500";

    const errorClass = "mt-1.5 text-sm text-red-600";

    if (loading) {
        return (
            <div className="p-6 text-center text-gray-500">
                Cargando clientes y productos...
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="w-full min-w-0 space-y-5 sm:space-y-6" noValidate>

            <h3 className="text-lg font-semibold text-gray-900 sm:text-xl">
                Registrar nueva venta
            </h3>

            {/* Cliente */}
            <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-gray-900">
                    Cliente
                </label>

                <select
                    className={inputClass}
                    value={customerId}
                    onChange={(e) => {
                        setCustomerId(e.target.value);
                        setErrors(prev => ({ ...prev, customer: "" }));
                    }}
                >
                    <option value="">Seleccionar cliente</option>

                    {customers.map(customer => {
                        const customerName = customer.fullName ?? customer.FullName;

                        const displayName =
                            customerName.toLowerCase() === "consumidor final"
                                ? "Consumidor General"
                                : customerName;

                        return (
                            <option
                                key={customer.id ?? customer.Id}
                                value={customer.id ?? customer.Id}
                            >
                                {displayName}
                            </option>
                        );
                    })}
                </select>

                {errors.customer && (
                    <p className={errorClass}>{errors.customer}</p>
                )}

                {customers.length === 0 && (
                    <p className={errorClass}>
                        No hay clientes activos disponibles.
                    </p>
                )}
            </div>

            {/* Seleccionar producto y cantidad */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_140px] sm:items-end">

                <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-900">
                        Producto
                    </label>

                    <select
                        className={inputClass}
                        value={productId}
                        onChange={(e) => {
                            setProductId(e.target.value);
                            setErrors(prev => ({ ...prev, product: "" }));
                        }}
                    >
                        <option value="">Seleccionar producto</option>

                        {products.map(product => (
                            <option
                                key={product.id ?? product.Id}
                                value={product.id ?? product.Id}
                            >
                                {product.name ?? product.Name} -
                                {" "}C$ {Number(product.price ?? product.Price).toFixed(2)}
                                {" "}(Stock: {product.stock ?? product.Stock})
                            </option>
                        ))}
                    </select>

                    {errors.product && (
                        <p className={errorClass}>{errors.product}</p>
                    )}

                    {products.length === 0 && (
                        <p className={errorClass}>
                            No hay productos activos disponibles.
                        </p>
                    )}
                </div>

                <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-900">
                        Cantidad
                    </label>

                    <input
                        type="number"
                        min="1"
                        step="1"
                        className={inputClass}
                        value={quantity}
                        onChange={(e) => {
                            setQuantity(e.target.value);
                            setErrors(prev => ({ ...prev, quantity: "" }));
                        }}
                    />

                    {errors.quantity && (
                        <p className={errorClass}>{errors.quantity}</p>
                    )}
                </div>
            </div>

            <button
                type="button"
                onClick={handleAddProduct}
                disabled={products.length === 0}
                className="w-full rounded-lg border border-blue-700 px-5 py-3 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
                + Agregar producto
            </button>

            {/* Detalle de la venta */}
            <div className="min-w-0">
                <h4 className="mb-3 text-sm font-semibold text-gray-800">
                    Productos de la venta
                </h4>

                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[650px] text-left text-sm">

                        <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                            <tr>
                                <th className="whitespace-nowrap px-4 py-3">Producto</th>
                                <th className="whitespace-nowrap px-4 py-3">Precio</th>
                                <th className="whitespace-nowrap px-4 py-3">Cantidad</th>
                                <th className="whitespace-nowrap px-4 py-3">Subtotal</th>
                                <th className="whitespace-nowrap px-4 py-3">Acción</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {items.map(item => (
                                <tr key={item.productId}>
                                    <td className="px-4 py-3">{item.name}</td>

                                    <td className="whitespace-nowrap px-4 py-3">
                                        C$ {item.price.toFixed(2)}
                                    </td>

                                    <td className="px-4 py-3">{item.quantity}</td>

                                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                                        C$ {item.subTotal.toFixed(2)}
                                    </td>

                                    <td className="px-4 py-3">
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveProduct(item.productId)}
                                            className="font-medium text-red-600 hover:text-red-800"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {items.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-4 py-6 text-center text-gray-500"
                                    >
                                        No hay productos agregados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="mt-2 text-xs text-gray-500 sm:hidden">
                    Desliza la tabla horizontalmente para ver todas las columnas.
                </p>
            </div>

            {errors.items && (
                <p className={errorClass}>{errors.items}</p>
            )}

            {/* Total */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4 sm:p-5">
                <span className="text-sm font-semibold text-gray-800 sm:text-base">
                    Total de la venta
                </span>

                <span className="text-xl font-bold text-gray-900 sm:text-2xl">
                    C$ {total.toFixed(2)}
                </span>
            </div>

            {/* Error */}
            {submitError && (
                <p className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {submitError}
                </p>
            )}

            <button
                type="submit"
                disabled={customers.length === 0 || products.length === 0}
                className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
                Registrar venta
            </button>

        </form>
    );
}

export default SaleForm;
