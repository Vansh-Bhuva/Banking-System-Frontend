import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api/axios";

export default function VerifyOtpPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit code");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.post(`/api/v1/transactions/${id}/verify`, null, { params: { otp } });
      navigate(`/transactions/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded shadow">
      <h1 className="text-xl font-bold mb-2">OTP Verification</h1>
      <p className="text-sm text-slate-500 mb-4">
        Enter the 6-digit code we emailed you. It expires in 5 minutes.
      </p>

      {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{error}</div>}

      <form onSubmit={submit} className="space-y-3">
        <input
          type="text"
          inputMode="numeric"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="------"
          maxLength={6}
          className="w-full border rounded px-3 py-2 text-center text-lg font-mono tracking-[0.4em]"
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