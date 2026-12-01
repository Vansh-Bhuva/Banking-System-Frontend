import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import ApplyAccount from "../pages/auth/ApplyAccount";
import ChangePassword from "../pages/auth/ChangePassword";

import Dashboard from "../pages/dashboard/Dashboard";

import Accounts from "../pages/accounts/Accounts";
import AccountDetails from "../pages/accounts/AccountDetails";
import CreateAccount from "../pages/accounts/CreateAccount"

import Transactions from "../pages/transactions/Transactions";
import TransactionDetails from "../pages/transactions/TransactionDetails";
import VerifyOtpPage from "../pages/transactions/VerifyOtpPage";

import TransferPage from "../pages/transfer/TransferPage";

import KycPage from "../pages/kyc/KycPage";
import KycGuard from "./KycGuard";

import BeneficiaryPage from "../pages/beneficiaries/BeneficiaryPage"

import Profile from "../pages/profile/Profile";

import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";

import ForgotPassword from "../pages/auth/ForgotPassword";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/apply" element={<ApplyAccount />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Dashboard />} />

            {/* Accounts */}
            <Route path="/accounts" element={<Accounts />} />
            <Route element={<KycGuard />}>
              <Route path="/accounts/create" element={<CreateAccount />} />
            </Route>
            <Route path="/accounts/:id" element={<AccountDetails />} />

            {/* Transactions */}
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/transactions/:id" element={<TransactionDetails />} />
            <Route path="/transactions/:id/verify-otp" element={<VerifyOtpPage />} />

            {/* Transfer */}
            <Route path="/transfer" element={<TransferPage />} />

            {/* KYC */}
            <Route path="/kyc" element={<KycPage />} />

            {/* Beneficary */}
            <Route path="/beneficiaries" element={<BeneficiaryPage />} />

            {/* Profile */}
            <Route path="/profile" element={<Profile />} />

            
          </Route>
        </Route>

        {/* Root */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="p-10 text-center">
              <h1 className="text-2xl font-bold">Page Not Found</h1>

              <p className="mt-2 text-slate-500">
                The page you are looking for does not exist.
              </p>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
