import api from "./axios.js"

export const chefAPI = {
  getAll: (params) => api.get("/chefs", { params }),
  getById: (id) => api.get(`/chefs/${id}`),
  submitOnboarding: (data) => api.post("/chef/onboarding", data),
  getDashboard: () => api.get("/chef/dashboard"),
  getEarnings: (params) => api.get("/chef/earnings", { params }),
}
