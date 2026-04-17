import api from "./axios.js"

export const orderAPI = {
  create: (data) => api.post("/orders", data),
  getCustomerOrders: () => api.get("/orders/my"),
  getById: (id) => api.get(`/orders/${id}`),
  getChefOrders: () => api.get("/chef/orders"),
  updateStatus: (id, status) => api.patch(`/chef/orders/${id}/status`, { status }),
  cancelOrder: (id) => api.patch(`/orders/${id}/cancel`),
}
