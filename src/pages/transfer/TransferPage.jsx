import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Loader2, ArrowLeftRight, AlertCircle, CheckCircle2 } from "lucide-react";
import accountService from "../../features/account/accountService";
import beneficiaryService from "../../features/beneficiaries/beneficiaryService";
import transactionService from "../../features/transaction/transactionService";
import { formatCurrency } from "../../utils/format";

export default function TransferPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: { senderAccountNumber: "", receiverAccountNumber: "", amount: "", description: "" },
  });

  const senderAccount = accounts.find(
    (a) => a.accountNumber === watch("senderAccountNumber")
  );

  useEffect(() => {
    Promise.all([accountService.list(), beneficiaryService.list()])
      .then(([accts, bens]) => {
        setAccounts(accts);
        setBeneficiaries(bens.filter((b) => b.status === "ACTIVE"));
        if (accts.length > 0) {
          reset((f) => ({ ...f, senderAccountNumber: accts[0].accountNumber }));
        }
      })
      .catch(() => setError("Failed to load data"));
  }, []);

  const onSubmit = async (data) => {
    setError("");
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await transactionService.transfer({
        senderAccountNumber: data.senderAccountNumber,
        receiverAccountNumber: data.receiverAccountNumber,
        amount: Number(data.amount),
        description: data.description || `Transfer to ${data.receiverAccountNumber}`,
      });
      setSuccess(res);
      setTimeout(() => navigate("/"), 3000);
    } catch (e) {
      setError(e.response?.data?.message || "Transfer failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (accounts.length === 0) {
    return (
      <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow text-center">
        <p>You need an account to transfer money.</p>
        <button
          onClick={() => navigate("/accounts/create")}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Create Account
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow text-center">
        <CheckCircle2 size={48} className="text-green-600 mx-auto" />
        <h2 className="text-xl font-bold mt-3">Transfer Initiated</h2>
        <p className="text-slate-600 mt-1">
          {formatCurrency(success.amount)} to {success.receiverAccountNumber}
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Reference: {success.referenceNumber}
        </p>
        <p className="text-sm mt-4 text-slate-500">
          Status: <strong>{success.status}</strong> — you'll be notified once processed.
        </p>
        <button
          onClick={() => navigate("/")}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <ArrowLeftRight /> Transfer Money
      </h1>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm flex items-start gap-2">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* From account */}
        <div>
          <label className="text-sm font-medium">From Account</label>
          <select
            {...register("senderAccountNumber", { required: "Select account" })}
            className="w-full border rounded px-3 py-2 mt-1"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.accountNumber}>
                {a.accountNumber} — {formatCurrency(a.balance)}
              </option>
            ))}
          </select>
          {senderAccount && (
            <p className="text-xs text-slate-500 mt-1">
              Available: <strong>{formatCurrency(senderAccount.balance)}</strong>
            </p>
          )}
        </div>

        {/* To account */}
        <div>
          <label className="text-sm font-medium">To Account</label>
          <input
            {...register("receiverAccountNumber", {
              required: "Receiver account required",
              pattern: { value: /^\d{12}$/, message: "Must be 12 digits" },
            })}
            placeholder="12-digit account number"
            className="w-full border rounded px-3 py-2 mt-1 font-mono"
          />
          {errors.receiverAccountNumber && (
            <p className="text-red-600 text-xs mt-1">{errors.receiverAccountNumber.message}</p>
          )}

          {beneficiaries.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-slate-500 mb-1">Quick select from beneficiaries:</p>
              <div className="flex flex-wrap gap-2">
                {beneficiaries.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      reset((f) => ({ ...f, receiverAccountNumber: b.accountNumber }))
                    }
                    className="text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded border"
                  >
                    {b.beneficiaryName} ({b.accountNumber.slice(-4)})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="text-sm font-medium">Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            min="1"
            {...register("amount", {
              required: "Amount required",
              min: { value: 1, message: "Must be at least ₹1" },
              validate: (v) =>
                !senderAccount || Number(v) <= Number(senderAccount.balance)
                  ? true
                  : "Exceeds available balance",
            })}
            className="w-full border rounded px-3 py-2 mt-1"
            placeholder="0.00"
          />
          {errors.amount && (
            <p className="text-red-600 text-xs mt-1">{errors.amount.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="text-sm font-medium">Description (optional)</label>
          <input
            {...register("description")}
            className="w-full border rounded px-3 py-2 mt-1"
            placeholder="e.g. Rent, lunch split"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          {submitting ? "Processing…" : "Transfer"}
        </button>
      </form>
    </div>
  );
}