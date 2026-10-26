import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../services/api/axios";
import { formatCurrency } from "../../utils/format";
import {
  isSettled,
  txColor,
  txLabel,
  txCounterparty,
} from "../../utils/tx";

function TransactionDetails() {
  const { id } = useParams();

  const [transaction, setTransaction] = useState(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the user's account so direction (in/out) can be determined
  useEffect(() => {
    api
      .get("/api/v1/accounts")
      .then((res) => {
        if (res.data.length > 0) setAccountNumber(res.data[0].accountNumber);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const fetchTransaction = async () => {
      try {
        const response = await api.get(`/api/v1/transactions/${id}`);
        setTransaction(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load transaction");
      } finally {
        setIsLoading(false);
      }
    };
    fetchTransaction();
  }, [id]);

  if (isLoading) return <div className="p-6">Loading transaction…</div>;

  if (error || !transaction) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-slate-800">
          Transaction Not Found
        </h2>
        <Link to="/transactions" className="mt-4 inline-block text-blue-600">
          Back to Transactions
        </Link>
      </div>
    );
  }

  const statusStyles = {
    COMPLETED: "bg-green-100 text-green-700",
    PROCESSING: "bg-blue-100 text-blue-700",
    FAILED: "bg-red-100 text-red-700",
    FLAGGED: "bg-amber-100 text-amber-700",
    REVERSED: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/transactions"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={18} />
        Back to Transactions
      </Link>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Transaction Details
        </h1>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Description</p>
            <p className="mt-1 font-medium text-slate-900">
              {transaction.description || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Transaction ID</p>
            <p className="mt-1 font-mono text-sm text-slate-900">
              {transaction.id}
            </p>
          </div>

          {/* Amount — color + sign driven by tx.js */}
          <div>
            <p className="text-sm text-slate-500">Amount</p>
            <p className={`mt-1 text-xl font-bold ${txColor(transaction, accountNumber)}`}>

              {formatCurrency(transaction.amount)}
            </p>
            {!isSettled(transaction) && (
              <p className="text-xs text-slate-500 mt-1">
                Pending — amount will reflect once completed
              </p>
            )}
          </div>

          <div>
            <p className="text-sm text-slate-500">Type</p>
            <p className="mt-1 font-medium text-slate-900">
              {transaction.type}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Date</p>
            <p className="mt-1 font-medium text-slate-900">
              {new Date(transaction.createdAt).toLocaleString("en-IN")}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Status</p>
            <span
              className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${statusStyles[transaction.status] || "bg-slate-100 text-slate-700"
                }`}
            >
              {transaction.status}
            </span>
          </div>

          {/* Counterparty info — uses tx helpers */}
          {accountNumber && (
            <>
              <div>
                <p className="text-sm text-slate-500">Direction</p>
                <p className="mt-1 font-medium text-slate-900">
                  {txLabel(transaction, accountNumber)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Counterparty</p>
                <p className="mt-1 font-mono text-sm text-slate-900">
                  {txCounterparty(transaction, accountNumber)}
                </p>
              </div>
            </>
          )}

          <div>
            <p className="text-sm text-slate-500">Sender Account</p>
            <p className="mt-1 font-mono text-sm text-slate-900">
              {transaction.senderAccountNumber}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Receiver Account</p>
            <p className="mt-1 font-mono text-sm text-slate-900">
              {transaction.receiverAccountNumber}
            </p>
          </div>

          {transaction.completedAt && (
            <div>
              <p className="text-sm text-slate-500">Completed At</p>
              <p className="mt-1 font-medium text-slate-900">
                {new Date(transaction.completedAt).toLocaleString("en-IN")}
              </p>
            </div>
          )}

          {transaction.referenceNumber && (
            <div>
              <p className="text-sm text-slate-500">Reference</p>
              <p className="mt-1 font-mono text-xs text-slate-900">
                {transaction.referenceNumber}
              </p>
            </div>
          )}

          {transaction.failureReason && (
            <div className="sm:col-span-2">
              <p className="text-sm text-slate-500">Failure Reason</p>
              <p className="mt-1 font-medium text-red-600">
                {transaction.failureReason}
              </p>
            </div>
          )}

          {transaction.status === "PROCESSING" && (
            <div className="sm:col-span-2 bg-amber-50 border border-amber-200 rounded p-4">
              <p className="text-sm text-amber-800 font-medium">
                This transfer requires OTP verification.
              </p>
              <Link
                to={`/transactions/${transaction.id}/verify-otp`}
                className="mt-2 inline-block bg-amber-600 text-white px-4 py-2 rounded text-sm hover:bg-amber-700"
              >
                Enter OTP →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TransactionDetails;