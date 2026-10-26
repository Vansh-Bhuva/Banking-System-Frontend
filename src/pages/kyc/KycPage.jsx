import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { CheckCircle2, Clock } from "lucide-react";
import kycService from "../../features/kyc/kycService";

export default function KycPage() {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const redirect = new URLSearchParams(location.search).get("redirect");

  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    if (!user?.id) {
      setLoading(false);
      setErr("Not logged in");
      return;
    }
    try {
      const data = await kycService.status(user.id);
      setKyc(data);
    } catch (e) {
      setErr("Failed to load KYC status");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user]);

  const onSubmit = async (data) => {
    setErr(""); setMsg("");
    try {
      const res = await kycService.submit(data);
      setMsg(res.message);
      await load();
      if (redirect) setTimeout(() => navigate(redirect), 2000);
    } catch (e) {
      setErr(e.response?.data?.message || "Submission failed");
    }
  };

  if (loading) return <p className="p-6">Loading KYC status…</p>;
  if (err && !kyc) return <div className="p-6 bg-red-100 text-red-700 rounded">{err}</div>;

  const submitted = kyc?.submittedAt && kyc.submittedAt !== "null" && kyc.submittedAt !== "";

  // ── FULL_KYC: no form, just success ──
  if (kyc?.kycStatus === "FULL_KYC") {
    return (
      <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">KYC Verification</h1>
        <div className="flex items-center gap-2 text-green-600 mb-4">
          <CheckCircle2 /> Your KYC is fully verified.
        </div>
        {redirect && (
          <button
            onClick={() => navigate(redirect)}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Continue to create account
          </button>
        )}
      </div>
    );
  }

  // ── PENDING (submitted but not approved) ──
  if (kyc?.kycStatus === "PENDING" && submitted) {
    return (
      <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">KYC Verification</h1>
        <div className="flex items-center gap-2 text-amber-600">
          <Clock /> Submitted — awaiting admin review.
        </div>
      </div>
    );
  }

  // ── PENDING (not yet submitted) or REJECTED → show form ──
  return (
    <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">KYC Verification</h1>

      <div className="mb-6 p-4 bg-slate-50 rounded">
        <p className="text-sm text-slate-600">Current status</p>
        <p className="font-semibold text-lg">{kyc?.kycStatus || "PENDING"}</p>
      </div>

      {kyc?.kycStatus === "REJECTED" && (
        <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">
          Your previous KYC was rejected. Please resubmit.
        </div>
      )}

      {msg && <div className="bg-green-100 text-green-800 p-2 rounded mb-3 text-sm">{msg}</div>}
      {err && <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{err}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="text-sm font-medium">Aadhaar (12 digits)</label>
          <input
            {...register("aadhaar", {
              required: "Required",
              pattern: { value: /^\d{12}$/, message: "Must be 12 digits" },
            })}
            className="w-full border rounded px-3 py-2 mt-1"
          />
          {errors.aadhaar && <p className="text-red-600 text-xs">{errors.aadhaar.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium">PAN</label>
          <input
            {...register("pan", {
              required: "Required",
              pattern: { value: /^[A-Z]{5}[0-9]{4}[A-Z]$/, message: "Format: ABCDE1234F" },
            })}
            className="w-full border rounded px-3 py-2 mt-1 uppercase"
          />
          {errors.pan && <p className="text-red-600 text-xs">{errors.pan.message}</p>}
        </div>

        <button
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? "Submitting…" : "Submit KYC"}
        </button>
      </form>
    </div>
  );
}