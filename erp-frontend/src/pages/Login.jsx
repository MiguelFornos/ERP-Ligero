
import { useState } from "react";
import { loginRequest } from "../services/api";
import { saveToken } from "../services/auth";
import { useNavigate } from "react-router-dom";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError("Completa todos los campos");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await loginRequest({
        username,
        password
      });

      saveToken(data.token);

      navigate("/dashboard");

    } catch (err) {
      setError("Usuario o contraseña incorrectos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8 sm:px-6">

      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-md rounded-xl bg-white p-5 shadow-md sm:p-8"
      >

        {/* Encabezado */}
        <div className="mb-7 text-center sm:mb-8">
          <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            ERP Ligero
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Inicia sesión para continuar
          </p>
        </div>

        {/* Usuario */}
        <div className="mb-5">
          <label
            htmlFor="username"
            className="mb-2 block text-sm font-medium text-gray-900"
          >
            Usuario
          </label>

          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            placeholder="Ingresa tu usuario"
            autoComplete="username"
            required
          />
        </div>

        {/* Contraseña */}
        <div className="mb-5">
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-gray-900"
          >
            Contraseña
          </label>

          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
            required
          />
        </div>

        {/* Error */}
        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Botón */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="mt-6 text-center text-xs text-gray-400">
          ERP Ligero · Sistema de gestión empresarial
        </p>

      </form>
    </div>
  );
}

export default Login;
