import api from "./axios.js"

export const menuAPI = {
  getAll: (params) => api.get("/menu", { params }),
  getById: (id) => api.get(`/menu/${id}`),
  getChefMenu: () => api.get("/chef/menu"),
  create: (data) => api.post("/chef/menu", data),
  update: (id, data) => api.put(`/chef/menu/${id}`, data),
  delete: (id) => api.delete(`/chef/menu/${id}`),
  toggleAvailability: (id) => api.patch(`/chef/menu/${id}/availability`),
}
