import { useEffect, useState } from "react";
import { User, Mail, ShieldCheck, Clock, AlertCircle, Lock } from "lucide-react";
import profileService from "../../features/profile/profileService";
import { formatDate } from "../../utils/format";
import PasswordResetFlow from "../../components/auth/PasswordResetFlow";

function Profile() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    profileService
      .get()
      .then(setUser)
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load profile")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-6">Loading profile…</p>;
  if (!user) return <p className="p-6 text-red-600">{error || "Failed to load"}</p>;

  const initials = (user.name || "")
    .split(" ")
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const kycBadge =
    {
      FULL_KYC: { icon: ShieldCheck, label: "KYC Verified", color: "text-green-600 bg-green-50" },
      PENDING: { icon: Clock, label: "KYC Pending", color: "text-amber-600 bg-amber-50" },
      REJECTED: { icon: AlertCircle, label: "KYC Rejected", color: "text-red-600 bg-red-50" },
      OTP_EKYC: { icon: ShieldCheck, label: "OTP e-KYC", color: "text-blue-600 bg-blue-50" },
    }[user.kycStatus] || { icon: Clock, label: user.kycStatus, color: "text-slate-600 bg-slate-50" };

  const KycIcon = kycBadge.icon;

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded text-sm">{error}</div>
      )}

      {/* Header card */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
            {initials || <User />}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-sm text-slate-500 capitalize">
              {user.role?.toLowerCase()}
            </p>
            <div className={`mt-2 inline-flex items-center gap-2 px-2 py-1 rounded text-sm ${kycBadge.color}`}>
              <KycIcon size={16} /> {kycBadge.label}
            </div>
          </div>
        </div>
      </div>

      {/* Info — read-only */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Personal Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={user.name || ""}
                disabled
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm bg-slate-50 text-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={user.email || ""}
                disabled
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm bg-slate-50 text-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Role</label>
            <input
              value={user.role || ""}
              disabled
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm bg-slate-50 text-slate-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">KYC Status</label>
            <div className={`w-full rounded-lg border border-slate-200 px-4 py-3 text-sm ${kycBadge.color}`}>
              {kycBadge.label}
            </div>
          </div>

          {user.kycVerifiedAt && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">KYC Verified At</label>
              <input
                value={formatDate(user.kycVerifiedAt)}
                disabled
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm bg-slate-50 text-slate-700"
              />
            </div>
          )}
        </div>
      </div>

      {/* Security — change password with email OTP */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Security</h2>
            <p className="mt-1 text-sm text-slate-500">
              Change your password using a code sent to your email.
            </p>
          </div>

          {!showPasswordForm && (
            <button
              onClick={() => setShowPasswordForm(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Lock size={16} />
              Change password
            </button>
          )}
        </div>

        {/* Unmounting on close resets the flow's state */}
        {showPasswordForm && (
          <PasswordResetFlow
            mode="profile"
            onCancel={() => setShowPasswordForm(false)}
            doneAction={
              <button
                onClick={() => setShowPasswordForm(false)}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm hover:bg-slate-50"
              >
                Close
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}

export default Profile;