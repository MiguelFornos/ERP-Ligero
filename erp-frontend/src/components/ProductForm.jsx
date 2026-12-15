
import { useState, useEffect } from "react";

function ProductForm({ onSubmit, initialData = null }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  // Cargar los datos cuando seleccionamos un producto para editar
  useEffect(() => {
    setName(initialData?.name ?? "");
    setDescription(initialData?.description ?? "");
    setPrice(initialData?.price ?? "");
    setStock(initialData?.stock ?? "");
    setErrors({});
    setSubmitError("");
  }, [initialData]);

  // Validar los campos
  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "El nombre del producto es obligatorio.";
    } else if (name.trim().length > 100) {
      newErrors.name = "El nombre no puede superar los 100 caracteres.";
    }

    if (description.length > 500) {
      newErrors.description = "La descripción no puede superar los 500 caracteres.";
    }

    if (price === "") {
      newErrors.price = "El precio es obligatorio.";
    } else if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      newErrors.price = "El precio debe ser mayor que cero.";
    }

    if (stock === "") {
      newErrors.stock = "Las existencias son obligatorias.";
    } else if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      newErrors.stock = "El stock debe ser un número entero igual o mayor que cero.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    // Detener el envío si existen errores
    if (!validateForm()) {
      return;
    }

    try {
      const product = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        stock: Number(stock),
      };

      await onSubmit(product);

      setName("");
      setDescription("");
      setPrice("");
      setStock("");
      setErrors({});
    } catch (error) {
      const backendErrors = error.validationErrors || {};
      const mappedErrors = {};

      Object.entries(backendErrors).forEach(([field, messages]) => {
        const fieldName = field.charAt(0).toLowerCase() + field.slice(1);

        if (["name", "description", "price", "stock"].includes(fieldName)) {
          mappedErrors[fieldName] = Array.isArray(messages)
            ? messages[0]
            : messages;
        }
      });

      if (Object.keys(mappedErrors).length > 0) {
        setErrors(mappedErrors);
        setSubmitError("");
      } else {
        setSubmitError(error.message || "No se pudo guardar el producto.");
      }
    }
  };

  const inputClass =
    "block w-full min-w-0 rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500";

  const errorClass = "mt-1.5 text-sm text-red-600";

  const clearFieldError = (field, isValid) => {
    if (isValid) {
      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full min-w-0 space-y-5 sm:space-y-6"
      noValidate
    >

      <h3 className="text-lg font-semibold text-gray-900 sm:text-xl">
        {initialData?.id ? "Editar producto" : "Registrar producto"}
      </h3>

      {/* Nombre */}
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Nombre del producto
        </label>

        <input
          type="text"
          className={`${inputClass} ${
            errors.name
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : ""
          }`}
          placeholder="Ej. Teclado mecánico"
          value={name}
          onChange={(e) => {
            const value = e.target.value;
            setName(value);

            clearFieldError(
              "name",
              value.trim().length > 0 && value.trim().length <= 100
            );
          }}
          maxLength={100}
        />

        <div className="mt-1 flex justify-between gap-2">
          {errors.name ? (
            <p className={errorClass}>{errors.name}</p>
          ) : (
            <span />
          )}

          <span className="shrink-0 text-xs text-gray-400">
            {name.length}/100
          </span>
        </div>
      </div>

      {/* Descripción */}
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Descripción
        </label>

        <textarea
          className={`${inputClass} resize-y ${
            errors.description
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : ""
          }`}
          placeholder="Descripción del producto"
          rows="3"
          value={description}
          onChange={(e) => {
            const value = e.target.value;
            setDescription(value);

            clearFieldError("description", value.length <= 500);
          }}
          maxLength={500}
        />

        <div className="mt-1 flex justify-between gap-2">
          {errors.description ? (
            <p className={errorClass}>{errors.description}</p>
          ) : (
            <span />
          )}

          <span className="shrink-0 text-xs text-gray-400">
            {description.length}/500
          </span>
        </div>
      </div>

      {/* Precio y existencias */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* Precio */}
        <div className="min-w-0">
          <label className="mb-2 block text-sm font-medium text-gray-900">
            Precio (C$)
          </label>

          <input
            type="number"
            className={`${inputClass} ${
              errors.price
                ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                : ""
            }`}
            placeholder="0.00"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => {
              const value = e.target.value;
              setPrice(value);

              clearFieldError(
                "price",
                value !== "" &&
                  Number.isFinite(Number(value)) &&
                  Number(value) > 0
              );
            }}
          />

          {errors.price && (
            <p className={errorClass}>{errors.price}</p>
          )}
        </div>

        {/* Existencias */}
        <div className="min-w-0">
          <label className="mb-2 block text-sm font-medium text-gray-900">
            Existencias
          </label>

          <input
            type="number"
            className={`${inputClass} ${
              errors.stock
                ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                : ""
            }`}
            placeholder="0"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => {
              const value = e.target.value;
              setStock(value);

              clearFieldError(
                "stock",
                value !== "" &&
                  Number.isInteger(Number(value)) &&
                  Number(value) >= 0
              );
            }}
          />

          {errors.stock && (
            <p className={errorClass}>{errors.stock}</p>
          )}
        </div>
      </div>

      {/* Error de la API */}
      {submitError && (
        <p className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {submitError}
        </p>
      )}

      {/* Botón */}
      <button
        type="submit"
        className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300"
      >
        {initialData?.id ? "Guardar cambios" : "Registrar producto"}
      </button>

    </form>
  );
}

export default ProductForm;
