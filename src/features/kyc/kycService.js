// features/kyc/kycService.js
import api from "../../services/api/axios";

const submit = async (data) => (await api.post("/api/auth/kyc/submit", data)).data;
const status = async (userId) =>
    (await api.get(`/api/auth/users/${userId}/kyc`)).data;

export default { submit, status };