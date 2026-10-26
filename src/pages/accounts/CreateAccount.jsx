import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";

import api from "../../services/api/axios";
import kycService from "../../features/kyc/kycService";

function CreateAccount() {
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);

  const [formData, setFormData] = useState({
    accountHolderName: "",
    email: "",
    phone: "",
    accountType: "SAVINGS",
    initialDeposit: "",
  });

  const [kycStatus, setKycStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Load KYC status on mount
  useEffect(() => {
    if (!user?.id) return;
    kycService
      .status(user.id)
      .then((d) => setKycStatus(d.kycStatus))
      .catch(() => setKycStatus("UNKNOWN"));
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await api.post("/api/v1/accounts", {
        ...formData,
        initialDeposit: Number(formData.initialDeposit),
      });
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

      {/* KYC banner — inside JSX, above the card */}
      {kycStatus && kycStatus !== "FULL_KYC" && (
        <div className="rounded-lg bg-amber-100 p-4 text-sm text-amber-800">
          Your KYC is not fully verified ({kycStatus}). You cannot open an account yet.
          <Link to="/kyc" className="ml-2 underline font-medium">
            Verify now
          </Link>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter the details to create a new bank account.
        </p>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Account Holder Name
            </label>
            <input
              type="text"
              name="accountHolderName"
              value={formData.accountHolderName}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              placeholder="Enter account holder name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              placeholder="Enter email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Account Type</label>
            <select
              name="accountType"
              value={formData.accountType}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="SAVINGS">Savings</option>
              <option value="CURRENT">Current</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Initial Balance
            </label>
            <input
              type="number"
              name="initialDeposit"
              value={formData.initialDeposit}
              onChange={handleChange}
              min="0"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              placeholder="Enter initial balance"
            />
          </div>

          {/* Removed: dailyTransactionLimit — backend sets based on KYC + account type */}

          <button
            type="submit"
            disabled={isLoading || (kycStatus && kycStatus !== "FULL_KYC")}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isLoading && <Loader2 size={18} className="animate-spin" />}
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateAccount;