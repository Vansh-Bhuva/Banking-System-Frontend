import api from "../../services/api/axios";

const submit = async (formData) =>
    (
        await api.post("/api/auth/kyc/submit", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        })
    ).data;

const status = async () => (await api.get("/api/auth/kyc/me")).data;

export default { submit, status };