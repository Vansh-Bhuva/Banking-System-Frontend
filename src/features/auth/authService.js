import api from "../../services/api/axios";

const login = async (credentials) => {
  const response = await api.post("/api/auth/login", credentials);
  const data = response.data;

  // Decode JWT to extract userId reliably
  const payload = JSON.parse(atob(data.token.split(".")[1]));

  const session = {
    token: data.token,
    user: {
      id: payload.userId,
      email: payload.sub,
      name: payload.name,
      role: payload.role,
    },
  };

  localStorage.setItem("auth", JSON.stringify(session));
  return session;
};

const register = async (userData) => {
  const response = await api.post("/api/auth/register", userData);
  return response.data;
};

const authService = { login, register };
export default authService;