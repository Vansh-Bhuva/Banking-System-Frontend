import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Clock, ShieldCheck } from "lucide-react";
import kycService from "../../features/kyc/kycService";

const MAX_BYTES = 2 * 1024 * 1024;
const IMAGES = ["image/jpeg", "image/png"];
const IMAGES_OR_PDF = [...IMAGES, "application/pdf"];

const fileRule = (allowed, label) => (files) => {
  const f = files?.[0];
  if (!f) return `${label} is required`;
  if (!allowed.includes(f.type)) return `${label}: unsupported file type`;
  if (f.size > MAX_BYTES) return `${label} must be 2 MB or smaller`;
  return true;
};

const inputCls = "w-full border rounded px-3 py-2 mt-1";

function KycPage() {
  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const load = () =>
    kycService
      .status()
      .then(setKyc)
      .catch(() => setError("Could not load your KYC status"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (v) => {
    setSubmitting(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("aadhaar", v.aadhaar.replace(/\s/g, ""));
      fd.append("pan", v.pan.trim().toUpperCase());
      fd.append("idProof", v.idProof[0]);
      fd.append("panCard", v.panCard[0]);
      fd.append("selfie", v.selfie[0]);
      await kycService.submit(fd);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "KYC submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="p-6">Loading…</p>;

  const status = kyc?.kycStatus;
  const submitted = !!kyc?.submittedAt;

  if (status === "FULL_KYC") {
    return (
      <div className="max-w-xl mx-auto mt-8 p-6 bg-white rounded shadow text-center">
        <ShieldCheck className="mx-auto text-green-600" size={40} />
        <h1 className="text-xl font-bold mt-3">KYC verified</h1>
        <p className="text-sm text-slate-500 mt-1">You can now open a bank account.</p>
        <Link
          to="/accounts/create"
          className="inline-block mt-4 bg-blue-600 text-white px-5 py-2 rounded"
        >
          Open an account
        </Link>
      </div>
    );
  }

  if (status === "PENDING" && submitted) {
    return (
      <div className="max-w-xl mx-auto mt-8 p-6 bg-white rounded shadow text-center">
        <Clock className="mx-auto text-amber-500" size={40} />
        <h1 className="text-xl font-bold mt-3">KYC under review</h1>
        <p className="text-sm text-slate-500 mt-1">
          We received your documents. Verification is usually done within one working day, and
          we will email you the result.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-8 p-6 bg-white rounded shadow">
      <h1 className="text-xl font-bold">Complete your KYC</h1>
      <p className="text-sm text-slate-500 mt-1 mb-4">
        Identity verification is required before you can open an account. Your documents are used
        only for verification and are visible only to authorised bank staff.
      </p>

      {status === "REJECTED" && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
          Your previous KYC was rejected
          {kyc.rejectionReason ? `: ${kyc.rejectionReason}` : "."} Please correct the details and
          resubmit.
        </div>
      )}
      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Aadhaar number</label>
          <input
            {...register("aadhaar", {
              required: "Required",
              pattern: { value: /^\d{4}\s?\d{4}\s?\d{4}$/, message: "Enter 12 digits" },
            })}
            className={inputCls}
            placeholder="12-digit Aadhaar number"
          />
          {errors.aadhaar && <p className="text-red-500 text-xs mt-1">{errors.aadhaar.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium">PAN</label>
          <input
            {...register("pan", {
              required: "Required",
              setValueAs: (v) => (v ? v.trim().toUpperCase() : v),
              pattern: { value: /^[A-Z]{5}[0-9]{4}[A-Z]$/, message: "Format: ABCPE1234F" },
            })}
            className={`${inputCls} uppercase`}
            placeholder="ABCPE1234F"
          />
          {errors.pan && <p className="text-red-500 text-xs mt-1">{errors.pan.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium">Aadhaar card or other ID proof (JPG, PNG or PDF, max 2 MB)</label>
          <input
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            {...register("idProof", { validate: fileRule(IMAGES_OR_PDF, "ID proof") })}
            className={inputCls}
          />
          {errors.idProof && <p className="text-red-500 text-xs mt-1">{errors.idProof.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium">PAN card (JPG, PNG or PDF, max 2 MB)</label>
          <input
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            {...register("panCard", { validate: fileRule(IMAGES_OR_PDF, "PAN card") })}
            className={inputCls}
          />
          {errors.panCard && <p className="text-red-500 text-xs mt-1">{errors.panCard.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium">Recent selfie (JPG or PNG, max 2 MB)</label>
          <input
            type="file"
            accept="image/jpeg,image/png"
            {...register("selfie", { validate: fileRule(IMAGES, "Selfie") })}
            className={inputCls}
          />
          {errors.selfie && <p className="text-red-500 text-xs mt-1">{errors.selfie.message}</p>}
        </div>

        <button
          disabled={submitting}
          className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50"
        >
          {submitting ? "Uploading…" : "Submit for verification"}
        </button>
      </form>
    </div>
  );
}

export default KycPage;