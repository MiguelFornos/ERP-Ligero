
import { useState, useEffect } from "react";

function CustomerForm({ onSubmit, initialData = null }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  // Cargar datos cuando seleccionamos un cliente para editar
  useEffect(() => {
    setFullName(initialData?.fullName ?? "");
    setEmail(initialData?.email ?? "");
    setPhone(initialData?.phone ?? "");
    setErrors({});
    setSubmitError("");
  }, [initialData]);

  // Validar los campos
  const validateForm = () => {
    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "El nombre del cliente es obligatorio.";
    } else if (fullName.trim().length > 150) {
      newErrors.fullName = "El nombre no puede superar los 150 caracteres.";
    }

    if (email.trim().length > 150) {
      newErrors.email = "El correo no puede superar los 150 caracteres.";
    } else if (
      email.trim() !== "" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      newErrors.email = "El correo electrónico no tiene un formato válido.";
    }

    if (phone.trim().length > 20) {
      newErrors.phone = "El teléfono no puede superar los 20 caracteres.";
    } else if (
      phone.trim() !== "" &&
      !/^[0-9+\-\s()]{7,20}$/.test(phone.trim())
    ) {
      newErrors.phone = "El teléfono contiene caracteres no válidos o tiene una longitud incorrecta.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    try {
      const customer = {
        fullName: fullName.trim(),
        email: email.trim() || null,
        phone: phone.trim() || null,
      };

      await onSubmit(customer);

      setFullName("");
      setEmail("");
      setPhone("");
      setErrors({});
    } catch (error) {
      const backendErrors = error.validationErrors || {};
      const mappedErrors = {};

      Object.entries(backendErrors).forEach(([field, messages]) => {
        const fieldName = field.charAt(0).toLowerCase() + field.slice(1);

        if (["fullName", "email", "phone"].includes(fieldName)) {
          mappedErrors[fieldName] = Array.isArray(messages)
            ? messages[0]
            : messages;
        }
      });

      if (Object.keys(mappedErrors).length > 0) {
        setErrors(mappedErrors);
        setSubmitError("");
      } else {
        setSubmitError(error.message || "No se pudo guardar el cliente.");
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
        {initialData?.id ? "Editar cliente" : "Registrar cliente"}
      </h3>

      {/* Nombre completo */}
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Nombre completo
        </label>

        <input
          type="text"
          className={`${inputClass} ${
            errors.fullName
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : ""
          }`}
          placeholder="Ej. Juan Pérez López"
          value={fullName}
          onChange={(e) => {
            const value = e.target.value;
            setFullName(value);

            clearFieldError(
              "fullName",
              value.trim().length > 0 && value.trim().length <= 150
            );
          }}
          maxLength={150}
        />

        <div className="mt-1 flex justify-between gap-2">
          {errors.fullName ? (
            <p className={errorClass}>{errors.fullName}</p>
          ) : (
            <span />
          )}

          <span className="shrink-0 text-xs text-gray-400">
            {fullName.length}/150
          </span>
        </div>
      </div>

      {/* Correo electrónico */}
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Correo electrónico
          <span className="ml-1 font-normal text-gray-500">(opcional)</span>
        </label>

        <input
          type="email"
          className={`${inputClass} ${
            errors.email
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : ""
          }`}
          placeholder="Ej. juan@gmail.com"
          value={email}
          onChange={(e) => {
            const value = e.target.value;
            setEmail(value);

            clearFieldError(
              "email",
              value.trim().length <= 150 &&
                (value.trim() === "" ||
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
            );
          }}
          maxLength={150}
        />

        <div className="mt-1 flex justify-between gap-2">
          {errors.email ? (
            <p className={errorClass}>{errors.email}</p>
          ) : (
            <span />
          )}

          <span className="shrink-0 text-xs text-gray-400">
            {email.length}/150
          </span>
        </div>
      </div>

      {/* Teléfono */}
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Teléfono
          <span className="ml-1 font-normal text-gray-500">(opcional)</span>
        </label>

        <input
          type="tel"
          className={`${inputClass} ${
            errors.phone
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : ""
          }`}
          placeholder="Ej. 88881234"
          value={phone}
          onChange={(e) => {
            const value = e.target.value;
            setPhone(value);

            clearFieldError(
              "phone",
              value.trim().length <= 20 &&
                (value.trim() === "" ||
                  /^[0-9+\-\s()]{7,20}$/.test(value.trim()))
            );
          }}
          maxLength={20}
        />

        {errors.phone && (
          <p className={errorClass}>{errors.phone}</p>
        )}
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
        {initialData?.id ? "Guardar cambios" : "Registrar cliente"}
      </button>

    </form>
  );
}

export default CustomerForm;
