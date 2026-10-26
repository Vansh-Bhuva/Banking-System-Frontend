import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Eye, Search } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../services/api/axios";
import { formatCurrency, formatDate } from "../../utils/format";
import {
  isOutgoing,
  isSettled,
  txSign,
  txColor,
  txLabel,
  txCounterparty,
} from "../../utils/tx";

function Transactions() {
  const [accountNumber, setAccountNumber] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // 1. Load the user's first account
  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const res = await api.get("/api/v1/accounts");
        if (res.data.length > 0) {
          setAccountNumber(res.data[0].accountNumber);
        } else {
          setIsLoading(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load account");
        setIsLoading(false);
      }
    };
    fetchAccount();
  }, []);

  // 2. Load transactions for that account
  useEffect(() => {
    if (!accountNumber) return;

    const fetchTransactions = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(
          `/api/v1/transactions/account/${accountNumber}`
        );
        setTransactions(res.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load transactions"
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchTransactions();
  }, [accountNumber]);

  // 3. Filter
  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      (t.description || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.referenceNumber || "").toLowerCase().includes(search.toLowerCase());

    const matchesType = type === "ALL" || t.type === type;

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
        <p className="mt-1 text-sm text-slate-500">
          View and manage your banking transactions.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm md:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search by description or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none"
        >
          <option value="ALL">All Types</option>
          <option value="TRANSFER">Transfer</option>
          <option value="DEPOSIT">Deposit</option>
          <option value="WITHDRAWAL">Withdrawal</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Transactions table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Transaction
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Date
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Type
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Amount
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Status
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                    Loading…
                  </td>
                </tr>
              )}

              {!isLoading &&
                filteredTransactions.map((t) => {
                  const outgoing = isOutgoing(t, accountNumber);
                  const settled = isSettled(t);

                  return (
                    <tr
                      key={t.id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      {/* Transaction — counterparty + icon */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`rounded-full p-2 ${!settled
                              ? "bg-slate-100 text-slate-500"
                              : outgoing
                                ? "bg-red-100 text-red-600"
                                : "bg-green-100 text-green-600"
                              }`}
                          >
                            {outgoing ? (
                              <ArrowUpRight size={18} />
                            ) : (
                              <ArrowDownLeft size={18} />
                            )}
                          </div>

                          <div>
                            <p className="font-medium text-slate-800">
                              {txLabel(t, accountNumber)}
                            </p>
                            <p className="text-xs text-slate-500 font-mono">
                              {txCounterparty(t, accountNumber)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {formatDate(t.createdAt)}
                      </td>

                      {/* Type */}
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={
                            outgoing
                              ? "font-medium text-red-600"
                              : "font-medium text-green-600"
                          }
                        >
                          {t.type}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className={`px-6 py-4 font-semibold ${txColor(t, accountNumber)}`}>
                        {txSign(t, accountNumber)}
                        {formatCurrency(t.amount)}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${t.status === "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : t.status === "PROCESSING"
                              ? "bg-blue-100 text-blue-700"
                              : t.status === "FAILED"
                                ? "bg-red-100 text-red-700"
                                : t.status === "FLAGGED"
                                  ? "bg-amber-100 text-amber-700"
                                  : t.status === "REVERSED"
                                    ? "bg-slate-100 text-slate-700"
                                    : "bg-slate-100 text-slate-600"
                            }`}
                        >
                          {t.status}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/transactions/${t.id}`}
                            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                          >
                            <Eye size={16} /> View
                          </Link>
                          {t.status === "PROCESSING" && (
                            <Link
                              to={`/transactions/${t.id}/verify-otp`}
                              className="text-sm bg-amber-500 text-white px-2 py-1 rounded hover:bg-amber-600"
                            >
                              Verify OTP
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {!isLoading && filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Transactions;