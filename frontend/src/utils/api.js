const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error("Unable to reach Motobond backend server (port 5000). Ensure the API server is running.");
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const msg =
      (data && typeof data === "object" && data.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  // Dashboard
  getDashboard: () => request("/dashboard"),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    return request(`/products?${qs.toString()}`);
  },
  getCategories: () => request("/products/categories"),
  getProductById: (id) => request(`/products/${id}`),
  createProduct: (payload) =>
    request("/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  setProductStatus: (id, isActive) =>
    request(`/products/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Rolls & Operations
  getRolls: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    return request(`/rolls?${qs.toString()}`);
  },
  receiveStock: (payload) =>
    request("/rolls/receive", { method: "POST", body: JSON.stringify(payload) }),
  cutRoll: (payload) =>
    request("/rolls/cut", { method: "POST", body: JSON.stringify(payload) }),
  adjustRoll: (id, payload) =>
    request(`/rolls/${id}/adjust`, { method: "PATCH", body: JSON.stringify(payload) }),

  // Vendors
  getVendors: (search = "") => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : "";
    return request(`/vendors${qs}`);
  },
  getVendorById: (id) => request(`/vendors/${id}`),
  createVendor: (payload) =>
    request("/vendors", { method: "POST", body: JSON.stringify(payload) }),
  updateVendor: (id, payload) =>
    request(`/vendors/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  // Transactions
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    return request(`/transactions?${qs.toString()}`);
  },

  // Enquiries
  getEnquiries: () => request("/enquiries"),
  submitEnquiry: (payload) =>
    request("/enquiries", { method: "POST", body: JSON.stringify(payload) }),
  updateEnquiryStatus: (id, status) =>
    request(`/enquiries/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
