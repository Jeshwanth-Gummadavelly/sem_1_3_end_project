const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8181/api";
function getAuthHeaders() {
  const headers = { "Content-Type": "application/json" };
  const userStr = localStorage.getItem("catalogUser");
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user && user.token) {
        headers["Authorization"] = `Bearer ${user.token}`;
      }
    } catch (e) {
      console.error("Error parsing user token", e);
    }
  }
  return headers;
}

export async function fetchProducts(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  const response = await fetch(`${API_BASE}/products?${params.toString()}`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Unable to load products");
  }

  return response.json();
}

export async function fetchCategories() {
  const response = await fetch(`${API_BASE}/categories`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Unable to load categories");
  }

  return response.json();
}

export async function fetchProductDetail(id) {
  const response = await fetch(`${API_BASE}/products/${id}`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Unable to load product detail");
  }

  return response.json();
}

export async function semanticSearch(query) {
  const response = await fetch(`${API_BASE}/search`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ query, limit: 8 })
  });

  if (!response.ok) {
    throw new Error("Search failed");
  }

  return response.json();
}

async function postJson(path, payload) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });

  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    const message = data?.message || data?.detail || text || "Request failed";
    throw new Error(message);
  }

  return data;
}

export function signupUser(payload) {
  return postJson("/auth/signup", payload);
}

export function loginUser(payload) {
  return postJson("/auth/login", payload);
}

export function addProductReview(productId, payload) {
  return postJson(`/products/${productId}/reviews`, payload);
}