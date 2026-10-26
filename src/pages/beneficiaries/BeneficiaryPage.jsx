import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Trash2, Plus, Clock } from "lucide-react";
import beneficiaryService from "../../features/beneficiaries/beneficiaryService";

export default function BeneficiaryPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    try {
      setList(await beneficiaryService.list());
    } catch {
      setErr("Failed to load beneficiaries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (data) => {
    setErr("");
    setMsg("");
    try {
      await beneficiaryService.add({
        beneficiaryName: data.beneficiaryName,
        accountNumber: data.accountNumber,
        ifsc: data.ifsc || null,
        nickname: data.nickname || null,
      });
      setMsg("Beneficiary added. Transfers above ₹10,000 allowed after cooling period.");
      reset();
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to add");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Remove beneficiary?")) return;
    try {
      await beneficiaryService.remove(id);
      load();
    } catch {
      setErr("Delete failed");
    }
  };

  if (loading) return <p className="p-6">Loading…</p>;

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 space-y-4">
      <h1 className="text-2xl font-bold">Beneficiaries</h1>

      {msg && <div className="bg-green-100 text-green-800 p-3 rounded text-sm">{msg}</div>}
      {err && <div className="bg-red-100 text-red-700 p-3 rounded text-sm">{err}</div>}

      {/* Add form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-4 rounded shadow space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <input
              {...register("beneficiaryName", { required: "Required" })}
              placeholder="Name"
              className="w-full border rounded px-3 py-2"
            />
            {errors.beneficiaryName && (
              <p className="text-red-600 text-xs">{errors.beneficiaryName.message}</p>
            )}
          </div>

          <div>
            <input
              {...register("accountNumber", {
                required: "Required",
                pattern: { value: /^\d{12}$/, message: "12 digits" },
              })}
              placeholder="Account number"
              className="w-full border rounded px-3 py-2 font-mono"
            />
            {errors.accountNumber && (
              <p className="text-red-600 text-xs">{errors.accountNumber.message}</p>
            )}
          </div>

          <div>
            <input
              {...register("nickname")}
              placeholder="Nickname (optional)"
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus size={16} />
          {isSubmitting ? "Adding…" : "Add Beneficiary"}
        </button>
      </form>

      {/* List */}
      <div className="bg-white rounded shadow divide-y">
        {list.length === 0 && (
          <p className="p-4 text-slate-500 text-sm">No beneficiaries yet.</p>
        )}
        {list.map((b) => (
          <div key={b.id} className="p-4 flex items-start justify-between">
            <div>
              <p className="font-medium">
                {b.beneficiaryName}
                {b.nickname && <span className="text-slate-500"> ({b.nickname})</span>}
              </p>
              <p className="text-sm text-slate-600 font-mono">{b.accountNumber}</p>
              {b.ifsc && <p className="text-xs text-slate-500">IFSC: {b.ifsc}</p>}
              <div className="mt-1 text-xs">
                {b.status === "PENDING_COOLING" && (
                  <span className="inline-flex items-center gap-1 text-amber-600">
                    <Clock size={12} />
                    Cooling until {new Date(b.coolingEndsAt).toLocaleString()}
                  </span>
                )}
                {b.status === "ACTIVE" && <span className="text-green-600">Active</span>}
                {b.status === "BLOCKED" && <span className="text-red-600">Blocked</span>}
              </div>
            </div>
            <button
              onClick={() => remove(b.id)}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}