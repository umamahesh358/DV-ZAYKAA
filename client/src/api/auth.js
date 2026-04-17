import api from "./axios.js"

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  verifyOtp: (data) => api.post("/auth/verify-otp", data),
  resendOtp: (data) => api.post("/auth/resend-otp", data),
  me: () => api.get("/auth/me"),
  updateRegion: (region) => api.patch("/auth/update-region", { region }),
}
