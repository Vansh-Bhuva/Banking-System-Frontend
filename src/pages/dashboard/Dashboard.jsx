import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeftRight, Wallet, TrendingUp, Plus } from "lucide-react";
import accountService from "../../features/account/accountService";
import transactionService from "../../features/transaction/transactionService";
import { formatCurrency, formatDate } from "../../utils/format";
import { txSign, txColor, txLabel, txCounterparty } from "../../utils/tx";

export default function Dashboard() {
  const { user } = useSelector((s) => s.auth);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const accts = await accountService.list();
        setAccounts(accts);
        if (accts.length > 0) {
          setSelectedAccount(accts[0]);
        }
      } catch (e) {
        setError("Failed to load accounts");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedAccount) return;
    transactionService
      .history(selectedAccount.accountNumber)
      .then((tx) => setTransactions(tx.slice(0, 5)))
      .catch(() => setTransactions([]));
  }, [selectedAccount]);

  if (loading) return <p className="p-6">Loading…</p>;
  if (error) return <div className="p-6 bg-red-100 text-red-700 rounded">{error}</div>;

  if (accounts.length === 0) {
    return (
      <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow text-center">
        <p className="text-slate-600 mb-4">You don't have any bank accounts yet.</p>
        <Link
          to="/accounts/create"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          <Plus size={16} /> Create Your First Account
        </Link>
      </div>
    );
  }

  const totalBalance = accounts.reduce((s, a) => s + Number(a.balance), 0);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {user?.name || "User"}</h1>

      {/* Total balance */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl p-6 shadow">
        <div className="flex items-center gap-2 text-blue-100 text-sm">
          <Wallet size={16} /> Total Balance
        </div>
        <p className="text-3xl font-bold mt-2">{formatCurrency(totalBalance)}</p>
        <p className="text-blue-100 text-sm mt-1">
          Across {accounts.length} account{accounts.length > 1 ? "s" : ""}
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/transfer"
          className="bg-white rounded-lg shadow p-4 hover:shadow-md transition flex items-center gap-3"
        >
          <div className="p-2 bg-blue-50 text-blue-600 rounded">
            <ArrowLeftRight size={20} />
          </div>
          <div>
            <p className="font-semibold">Transfer Money</p>
            <p className="text-xs text-slate-500">Send to any account</p>
          </div>
        </Link>
        <Link
          to="/accounts"
          className="bg-white rounded-lg shadow p-4 hover:shadow-md transition flex items-center gap-3"
        >
          <div className="p-2 bg-green-50 text-green-600 rounded">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="font-semibold">All Accounts</p>
            <p className="text-xs text-slate-500">View all accounts</p>
          </div>
        </Link>
      </div>

      {/* Accounts list */}
      <div>
        <h2 className="font-semibold text-slate-700 mb-2">Your Accounts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedAccount(a)}
              className={`text-left rounded-lg shadow p-4 bg-white transition ${selectedAccount?.id === a.id
                  ? "ring-2 ring-blue-500"
                  : "hover:shadow-md"
                }`}
            >
              <p className="text-xs text-slate-500 uppercase">{a.accountType}</p>
              <p className="font-mono text-sm">{a.accountNumber}</p>
              <p className="text-xl font-bold mt-2">{formatCurrency(a.balance)}</p>
              <p className="text-xs mt-1 text-slate-500">{a.status}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent transactions */}
      {selectedAccount && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-slate-700">
              Recent Transactions — {selectedAccount.accountNumber}
            </h2>
            <Link
              to={`/accounts/${selectedAccount.accountNumber}`}
              className="text-sm text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="bg-white rounded shadow divide-y">
            {transactions.length === 0 && (
              <p className="p-4 text-slate-500 text-sm">No transactions yet.</p>
            )}
            {transactions.map((t) => {
              const acct = selectedAccount.accountNumber;
              return (
                <div key={t.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">
                      {txLabel(t, acct)}{" "}
                      <span className="font-mono">{txCounterparty(t, acct)}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(t.createdAt)} · {t.status}
                    </p>
                  </div>
                  <p className={`font-semibold ${txColor(t, acct)}`}>
                    {txSign(t, acct)}{formatCurrency(t.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}