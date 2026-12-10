import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { changePassword, clearAuthState } from "../../features/auth/authSlice";

const inputCls =
  "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500";

function ChangePassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, isError, message } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    dispatch(clearAuthState());
  }, [dispatch]);

  // No pre-auth token means the user did not come from a temp-password login
  if (!sessionStorage.getItem("preauth")) {
    return <Navigate to="/login" replace />;
  }

  const onSubmit = async ({ currentPassword, newPassword }) => {
    const result = await dispatch(changePassword({ currentPassword, newPassword }));
    if (changePassword.fulfilled.match(result)) {
      navigate("/kyc");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
            <KeyRound size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Set a new password</h1>
          <p className="mt-2 text-sm text-slate-500">
            For your security, replace the temporary password before continuing.
          </p>
        </div>

        {isError && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{message}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">Temporary password</label>
            <input
              type="password"
              className={inputCls}
              {...register("currentPassword", { required: "Temporary password is required" })}
            />
            {errors.currentPassword && (
              <p className="mt-1 text-sm text-red-500">{errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">New password</label>
            <input
              type="password"
              className={inputCls}
              {...register("newPassword", {
                required: "New password is required",
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/,
                  message: "8-64 chars with upper, lower, digit and symbol",
                },
              })}
            />
            {errors.newPassword && (
              <p className="mt-1 text-sm text-red-500">{errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Confirm new password</label>
            <input
              type="password"
              className={inputCls}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (v) => v === watch("newPassword") || "Passwords do not match",
              })}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? "Saving..." : "Change password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;