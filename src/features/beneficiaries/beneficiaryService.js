import api from "../../services/api/axios";

const list = async () => (await api.get("/api/v1/beneficiaries")).data;
const add = async (data) => (await api.post("/api/v1/beneficiaries", data)).data;
const remove = async (id) => (await api.delete(`/api/v1/beneficiaries/${id}`)).data;

export default { list, add, remove };