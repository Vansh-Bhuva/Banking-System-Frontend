import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { MailCheck } from "lucide-react";
import authService from "../../features/auth/authService";
import { Eye, EyeOff } from "lucide-react";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/;

const inputCls =
    "w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500";
const primaryBtn =
    "rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50";

const getError = (err, fallback) => {
    const d = err.response?.data;
    return d?.message || d?.detail || fallback;
};

/**
 * mode="forgot"  -> asks for an email (public)
 * mode="profile" -> asks for the current password (signed-in user)
 */
function PasswordResetFlow({ mode, onCancel, doneAction }) {
    const isForgot = mode === "forgot";
    const signedInEmail = useSelector((state) => state.auth.user?.email);

    const [step, setStep] = useState("start"); // start | reset | done
    const [email, setEmail] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [cooldown, setCooldown] = useState(0);
    const [showPassword, setShowPassword] = useState(false);

    const cleanEmail = email.trim().toLowerCase();
    const shownEmail = isForgot ? cleanEmail : signedInEmail;

    useEffect(() => {
        if (cooldown <= 0) return;
        const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    // Step 1: request the code
    const requestOtp = async (e) => {
        e?.preventDefault();
        if (isForgot && !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
            return setError("Enter a valid email address");
        }
        if (!isForgot && !currentPassword) {
            return setError("Enter your current password");
        }

        setLoading(true);
        setError("");
        try {
            await authService.requestPasswordOtp(
                isForgot ? { email: cleanEmail } : { currentPassword }
            );
            setStep("reset");
            setCooldown(60);
        } catch (err) {
            setError(getError(err, "Could not send the code"));
        } finally {
            setLoading(false);
        }
    };

    // Step 2: verify the code and set the new password
    const submitReset = async (e) => {
        e.preventDefault();
        if (!/^\d{6}$/.test(otp)) return setError("Enter the 6-digit code");
        if (!PASSWORD_RULE.test(newPassword))
            return setError("Password needs 8-64 chars with upper, lower, digit and symbol");
        if (newPassword !== confirmPassword) return setError("Passwords do not match");

        setLoading(true);
        setError("");
        try {
            await authService.resetPassword({
                ...(isForgot && { email: cleanEmail }),
                otp,
                newPassword,
            });
            setStep("done");
        } catch (err) {
            setError(getError(err, "Could not change the password"));
        } finally {
            setLoading(false);
        }
    };

    const backToStart = () => {
        setStep("start");
        setOtp("");
        setError("");
    };

    const errorBox = error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
    );

    // ───────── START ─────────
    if (step === "start") {
        return (
            <form onSubmit={requestOtp} className="space-y-4">
                {errorBox}

                {isForgot ? (
                    <div>
                        <label className="mb-2 block text-sm font-medium">Registered email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className={inputCls}
                            autoFocus
                        />
                    </div>
                ) : (
                    <div>
                        <label className="mb-2 block text-sm font-medium">Current password</label>
                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className={inputCls}
                            autoFocus
                        />
                    </div>
                )}

                <div className="flex gap-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className={`${primaryBtn} ${isForgot ? "w-full" : ""}`}
                    >
                        {loading ? "Sending..." : "Send verification code"}
                    </button>
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="rounded-lg border border-slate-200 px-5 py-3 text-sm hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        );
    }

    // ───────── RESET ─────────
    if (step === "reset") {
        return (
            <form onSubmit={submitReset} className="space-y-4">
                {errorBox}

                <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    <MailCheck size={18} className="mt-0.5 shrink-0" />
                    <span>
                        If the details are valid, a 6-digit code was sent to <b>{shownEmail}</b>. It expires in
                        5 minutes.
                    </span>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium">Verification code</label>
                    <input
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="------"
                        className={`${inputCls} text-center text-xl tracking-[0.5em]`}
                        autoFocus
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="relative">
                        <label className="mb-2 block text-sm font-medium">New password</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className={inputCls}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-3 top-13 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium">Confirm new password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className={inputCls}
                        />
                    </div>
                </div>

                <button type="submit" disabled={loading} className={`${primaryBtn} w-full`}>
                    {loading ? "Saving..." : "Change password"}
                </button>

                <div className="flex items-center justify-between text-sm">
                    <button
                        type="button"
                        onClick={requestOtp}
                        disabled={cooldown > 0 || loading}
                        className="font-medium text-blue-600 hover:underline disabled:text-slate-400 disabled:no-underline"
                    >
                        {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel && !isForgot ? onCancel : backToStart}
                        className="text-slate-500 hover:text-slate-800"
                    >
                        {isForgot ? "Change email" : "Cancel"}
                    </button>
                </div>
            </form>
        );
    }

    // ───────── DONE ─────────
    return (
        <div className="space-y-4 text-center">
            <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                Password changed successfully. A confirmation email has been sent.
            </div>
            {doneAction}
        </div>
    );
}

export default PasswordResetFlow;