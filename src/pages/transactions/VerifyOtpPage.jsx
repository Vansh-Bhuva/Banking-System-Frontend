import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api/axios";

export default function VerifyOtpPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [displayedOtp, setDisplayedOtp] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Dev only: fetch the OTP from backend (in prod, OTP goes by SMS)
  useEffect(() => {
    api.get(`/api/v1/transactions/${id}/otp`)
      .then((res) => setDisplayedOtp(res.data.otp))
      .catch(() => {});
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.post(`/api/v1/transactions/${id}/verify?otp=${otp}`);
      navigate(`/transactions/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded shadow">
      <h1 className="text-xl font-bold mb-4">OTP Verification</h1>

      {displayedOtp && (
        <div className="bg-blue-100 text-blue-700 p-2 rounded mb-3 text-sm">
          <strong>DEV MODE:</strong> OTP is <code>{displayedOtp}</code>
          <br />
          <span className="text-xs">In production, this is sent via SMS</span>
        </div>
      )}

      {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{error}</div>}

      <form onSubmit={submit} className="space-y-3">
        <input
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter 6-digit OTP"
          maxLength={6}
          className="w-full border rounded px-3 py-2 text-center text-lg font-mono"
          required
        />
        <button
          disabled={submitting}
          className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50"
        >
          {submitting ? "Verifying…" : "Verify OTP"}
        </button>
      </form>
    </div>
  );
}