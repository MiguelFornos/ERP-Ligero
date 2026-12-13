import { useState } from "react";
import { loginRequest } from "../services/api";
import { saveToken } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { Button } from "flowbite-react";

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
    
<div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 cursor-default">
  <form
    onSubmit={handleSubmit}
    className="w-full max-w-sm mx-auto bg-white p-8 rounded-xl shadow-md"
  >
    <h2 className="text-2xl font-bold text-center text-gray-800 mb-8 select-none">
      Login ERP
    </h2>

    <div className="mb-5">
      <label
        htmlFor="username"
        className="block mb-2.5 text-sm font-medium text-gray-900 select-none"
      >
        Usuario
      </label>

      <input
        type="text"
        id="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full px-3 py-2.5  cursor-text"
        placeholder="Ingresa tu usuario"
        required
      />
    </div>

    <div className="mb-5">
      <label
        htmlFor="password"
        className="block mb-2.5 text-sm font-medium text-gray-900 select-none "
      >
        Contraseña
      </label>

      <input
        type="password"
        id="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full px-3 py-2.5  cursor-text"
        placeholder="Ingresa tu contraseña"
        required
      />
    </div>

    {error && (
      <p className="text-sm text-red-600 mb-4">
        {error}
      </p>
    )}

    <button
      type="submit"
      disabled={loading}
      className="w-full text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50"
    >
      {loading ? "Ingresando..." : "Ingresar"}
    </button>
  </form>
</div>

  );
}

export default Login;