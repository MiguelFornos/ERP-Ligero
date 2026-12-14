const API_URL = import.meta.env.VITE_API_URL || "https://localhost:7097/api";

// 🔐 Headers con token automático
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

// Manejar errores devueltos por el backend
async function handleApiError(response, defaultMessage) {
  let data = null;

  try {
    data = await response.json();
  } catch {
    // La respuesta no contiene JSON
  }

  const error = new Error(
    data?.message || data?.title || defaultMessage
  );

  error.validationErrors = data?.errors || {};

  throw error;
}

// 🔑 LOGIN (no usa token)
export async function loginRequest(data) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    throw new Error("Credenciales incorrectas");
  }

  return await response.json();
}

// 📦 GET PRODUCTOS
export async function getProducts() {
  const response = await fetch(`${API_URL}/products`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al obtener productos");
  }

  return await response.json();
}

// ➕ CREAR PRODUCTO
export async function createProduct(data) {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    await handleApiError(response, "Error al crear producto");
  }

  return await response.json();
}

// ✏️ ACTUALIZAR PRODUCTO
export async function updateProduct(id, data) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    await handleApiError(response, "Error al actualizar producto");
  }
}

// ❌ ELIMINAR PRODUCTO
export async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al eliminar producto");
  }
}

// REACTIVAR PRODUCTO
export async function reactivateProduct(id) {
  const response = await fetch(`${API_URL}/products/${id}/reactivate`, {
    method: "PUT",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al reactivar producto");
  }
}

// 👥 GET CLIENTES
export async function getCustomers() {
  const response = await fetch(`${API_URL}/customers`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al obtener clientes");
  }

  return await response.json();
}

// ➕ CREAR CLIENTE
export async function createCustomer(data) {
  const response = await fetch(`${API_URL}/customers`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    await handleApiError(response, "Error al crear cliente");
  }

  return await response.json();
}

// ✏️ ACTUALIZAR CLIENTE
export async function updateCustomer(id, data) {
  const response = await fetch(`${API_URL}/customers/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    await handleApiError(response, "Error al actualizar cliente");
  }
}

// ❌ DESACTIVAR CLIENTE
export async function deleteCustomer(id) {
  const response = await fetch(`${API_URL}/customers/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al desactivar cliente");
  }
}

// ♻️ REACTIVAR CLIENTE
export async function reactivateCustomer(id) {
  const response = await fetch(`${API_URL}/customers/${id}/reactivate`, {
    method: "PUT",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al reactivar cliente");
  }
}


// 💰 OBTENER TODAS LAS VENTAS
export async function getSales() {
  const response = await fetch(`${API_URL}/sales`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Error al obtener ventas");
  }

  return await response.json();
}

// 🔎 OBTENER VENTA POR ID
export async function getSaleById(id) {
  const response = await fetch(`${API_URL}/sales/${id}`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    await handleApiError(response, "Error al obtener la venta");
  }

  return await response.json();
}

// ➕ REGISTRAR VENTA
export async function createSale(data) {
  const response = await fetch(`${API_URL}/sales`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    await handleApiError(response, "Error al registrar la venta");
  }

  return await response.json();
}

// ❌ CANCELAR VENTA
export async function cancelSale(id) {
  const response = await fetch(`${API_URL}/sales/${id}/cancel`, {
    method: "POST",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    await handleApiError(response, "Error al cancelar la venta");
  }
}
