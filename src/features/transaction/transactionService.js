import api from "../../services/api/axios";

const history = async (accountNumber) =>
  (await api.get(`/api/v1/transactions/account/${accountNumber}`)).data;

const get = async (id) => (await api.get(`/api/v1/transactions/${id}`)).data;

const transfer = async (payload) =>
  (await api.post("/api/v1/transactions/transfer", payload)).data;

export default { history, get, transfer };