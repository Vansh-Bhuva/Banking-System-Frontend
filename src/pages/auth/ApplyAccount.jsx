import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { UserPlus, MailCheck, Clock } from "lucide-react";
import authService from "../../features/auth/authService";

const inputCls =
  "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500";

const getError = (err, fallback) => {
  const d = err.response?.data;
  return d?.message || d?.detail || fallback;
};

function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-red-500">{error.message}</p>}
    </div>
  );
}

function ApplyAccount() {
  const [step, setStep] = useState("form"); // form | otp | done
  const [payload, setPayload] = useState(null);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");
    const body = {
      ...data,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      pan: data.pan.toUpperCase(),
    };
    try {
      await authService.requestAccount(body);
      setPayload(body);
      setStep("otp");
      setCooldown(60);
    } catch (err) {
      setError(getError(err, "Could not submit your request"));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit code");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authService.verifyRequestEmail({ email: payload.email, otp });
      setStep("done");
    } catch (err) {
      setError(getError(err, "Verification failed"));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setError("");
    setInfo("");
    try {
      await authService.requestAccount(payload);
      setCooldown(60);
      setInfo("If a new code was allowed, it has been sent. Check your inbox.");
    } catch (err) {
      setError(getError(err, "Could not resend the code"));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg">
        {/* ───────── STEP 1: FORM ───────── */}
        {step === "form" && (
          <>
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                <UserPlus size={24} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Apply for an Account</h1>
              <p className="mt-2 text-sm text-slate-500">
                Submit your details. The bank will verify them and email your login.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Full name" error={errors.name}>
                <input
                  className={inputCls}
                  placeholder="As on your ID"
                  {...register("name", { required: "Name is required" })}
                />
              </Field>

              <Field label="Email" error={errors.email}>
                <input
                  type="email"
                  className={inputCls}
                  placeholder="you@example.com"
                  {...register("email", { required: "Email is required" })}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Phone" error={errors.phone}>
                  <input
                    className={inputCls}
                    placeholder="10-digit mobile"
                    {...register("phone", {
                      required: "Phone is required",
                      pattern: { value: /^\d{10}$/, message: "Enter 10 digits" },
                    })}
                  />
                </Field>

                <Field label="Date of birth" error={errors.dateOfBirth}>
                  <input
                    type="date"
                    className={inputCls}
                    {...register("dateOfBirth", {
                      required: "Date of birth is required",
                      validate: (v) => {
                        const limit = new Date();
                        limit.setFullYear(limit.getFullYear() - 18);
                        return new Date(v) <= limit || "You must be at least 18 years old";
                      },
                    })}
                  />
                </Field>
              </div>

              <Field label="Address" error={errors.address}>
                <textarea
                  rows={2}
                  className={inputCls}
                  {...register("address", { required: "Address is required" })}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Aadhaar number" error={errors.aadhaar}>
                  <input
                    className={inputCls}
                    placeholder="12 digits"
                    {...register("aadhaar", {
                      required: "Aadhaar is required",
                      pattern: { value: /^\d{12}$/, message: "Enter 12 digits" },
                    })}
                  />
                </Field>

                <Field label="PAN" error={errors.pan}>
                  <input
                    className={`${inputCls} uppercase`}
                    placeholder="ABCDE1234F"
                    {...register("pan", {
                      required: "PAN is required",
                      pattern: {
                        value: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/,
                        message: "Invalid PAN format",
                      },
                    })}
                  />
                </Field>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit application"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have login details?{" "}
              <Link to="/login" className="font-medium text-blue-600 hover:underline">
                Login
              </Link>
            </p>
          </>
        )}

        {/* ───────── STEP 2: OTP ───────── */}
        {step === "otp" && (
          <>
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                <MailCheck size={24} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Verify your email</h1>
              <p className="mt-2 text-sm text-slate-500">
                We sent a 6-digit code to <b>{payload.email}</b>. It expires in 5 minutes.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}
            {info && (
              <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{info}</div>
            )}

            <form onSubmit={verify} className="space-y-4">
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                maxLength={6}
                placeholder="------"
                className={`${inputCls} text-center text-2xl tracking-[0.5em]`}
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify"}
              </button>
            </form>

            <div className="mt-4 text-center text-sm">
              <button
                onClick={resend}
                disabled={cooldown > 0}
                className="font-medium text-blue-600 hover:underline disabled:text-slate-400 disabled:no-underline"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
            </div>
          </>
        )}

        {/* ───────── STEP 3: DONE ───────── */}
        {step === "done" && (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-600 text-white">
              <Clock size={24} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Application under review</h1>
            <p className="mt-3 text-sm text-slate-500">
              Your email is verified. The bank will review your details. If approved, you will
              receive your login email and a temporary password at <b>{payload.email}</b>.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Back to login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default ApplyAccount;