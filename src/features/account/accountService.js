import api from "../../services/api/axios";

const list = async () => (await api.get("/api/v1/accounts")).data;

const get = async (accountNumber) => (await api.get(`/api/v1/accounts/${accountNumber}`)).data;

const balance = async (accountNumber) =>
  (await api.get(`/api/v1/accounts/${accountNumber}/balance`)).data;

export default { list, get, balance };