import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Info, Loader2 } from "lucide-react";

import api from "../../services/api/axios";
import profileService from "../../features/profile/profileService";

const TYPES = [
  { value: "SAVINGS", label: "Savings" },
  { value: "CURRENT", label: "Current" },
];

function CreateAccount() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [ownedTypes, setOwnedTypes] = useState([]);
  const [accountType, setAccountType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([profileService.get(), api.get("/api/v1/accounts")])
      .then(([p, accounts]) => {
        setProfile(p);
        const owned = accounts.data.map((a) => a.accountType);
        setOwnedTypes(owned);
        const free = TYPES.find((t) => !owned.includes(t.value));
        setAccountType(free ? free.value : "");
      })
      .catch(() => setError("Could not load your details. Please refresh."));
  }, []);

  const kycOk = profile?.kycStatus === "FULL_KYC";
  const available = TYPES.filter((t) => !ownedTypes.includes(t.value));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await api.post("/api/v1/accounts", { accountType });
      navigate(`/accounts/${response.data.accountNumber}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/accounts"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Accounts
      </Link>

      {profile && !kycOk && (
        <div className="rounded-lg bg-amber-100 p-4 text-sm text-amber-800">
          Your KYC is not fully verified ({profile.kycStatus}). You cannot open an account yet.
          <Link to="/kyc" className="ml-2 underline font-medium">
            Verify now
          </Link>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Open an Account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose the type of account you want to open.
        </p>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>
        )}

        {profile && (
          <div className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-medium text-slate-900">{profile.name}</p>
            <p>{profile.email}</p>
            <p className="mt-1 text-xs text-slate-500">
              Account details are taken from your verified KYC profile.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">Account Type</label>
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              disabled={available.length === 0}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100"
            >
              {available.length === 0 && <option>You already have both account types</option>}
              {available.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
            <Info size={18} className="mt-0.5 shrink-0" />
            <span>
              New accounts open with a balance of ₹0. To add money, deposit cash at a bank
              branch, where the bank records it on your account, or receive a transfer from
              another account.
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading || !kycOk || !accountType}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isLoading && <Loader2 size={18} className="animate-spin" />}
            {isLoading ? "Opening Account..." : "Open Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateAccount;