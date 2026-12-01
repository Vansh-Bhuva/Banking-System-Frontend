import api from "../../services/api/axios";

const saveSession = (token) => {
  const payload = JSON.parse(atob(token.split(".")[1]));
  const session = {
    token,
    user: { id: payload.userId, email: payload.sub, name: payload.name, role: payload.role },
  };
  localStorage.setItem("auth", JSON.stringify(session));
  return session;
};

const login = async (credentials) => {
  const { data } = await api.post("/api/auth/login", credentials);

  if (data.stage === "PASSWORD_CHANGE") {
    sessionStorage.setItem("preauth", JSON.stringify({ token: data.token }));
    return { stage: "PASSWORD_CHANGE" };
  }
  return { ...saveSession(data.token), stage: "FULL" };
};

const changePassword = async ({ currentPassword, newPassword }) => {
  const pre = JSON.parse(sessionStorage.getItem("preauth") || "{}");
  const { data } = await api.post(
    "/api/auth/password/change",
    { currentPassword, newPassword },
    { headers: { Authorization: `Bearer ${pre.token}` } }
  );
  sessionStorage.removeItem("preauth");
  return { ...saveSession(data.token), stage: "FULL" };
};

const requestPasswordOtp = async (payload) => {
  const { data } = await api.post("/api/auth/password/otp", payload);
  return data;
};

const resetPassword = async (payload) => {
  const { data } = await api.post("/api/auth/password/reset", payload);
  return data;
};

const requestAccount = (payload) => api.post("/api/auth/account-requests", payload).then(r => r.data);
const verifyRequestEmail = (payload) => api.post("/api/auth/account-requests/verify-email", payload).then(r => r.data);

export default { login, changePassword, requestAccount, verifyRequestEmail ,requestPasswordOtp,
  resetPassword,};