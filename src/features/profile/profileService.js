import api from "../../services/api/axios";

const get = async () => (await api.get("/api/auth/profile")).data;

export default { get };