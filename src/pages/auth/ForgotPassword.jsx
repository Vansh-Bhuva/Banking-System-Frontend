import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import PasswordResetFlow from "../../components/auth/PasswordResetFlow";

function ForgotPassword() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
            <KeyRound size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Reset your password</h1>
          <p className="mt-2 text-sm text-slate-500">
            We&apos;ll email you a verification code to set a new password.
          </p>
        </div>

        <PasswordResetFlow
          mode="forgot"
          doneAction={
            <Link
              to="/login"
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Go to login
            </Link>
          }
        />

        <p className="mt-6 text-center text-sm text-slate-500">
          Remembered it?{" "}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;