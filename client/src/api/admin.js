import api from "./axios.js"

export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getPendingChefs: () => api.get("/admin/chefs/pending"),
  approveChef: (id) => api.patch(`/admin/chefs/${id}/approve`),
  rejectChef: (id, reason) => api.patch(`/admin/chefs/${id}/reject`, { reason }),
  getOrders: (params) => api.get("/admin/orders", { params }),
  getAnalytics: (params) => api.get("/admin/analytics", { params }),
}
