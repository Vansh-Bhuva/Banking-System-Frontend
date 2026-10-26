import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import kycService from "../features/kyc/kycService";

export default function KycGuard() {
    const { user } = useSelector((s) => s.auth);
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.id) {
            setLoading(false);
            return;
        }
        kycService.status(user.id)
            .then((d) => {
                console.log("KycGuard status:", d);
                setStatus(d.kycStatus);
            })
            .catch(() => setStatus("UNKNOWN"))
            .finally(() => setLoading(false));
    }, [user]);

    if (loading) return <p className="p-6">Checking KYC…</p>;
    if (!user?.id) return <Navigate to="/login" replace />;
    if (status !== "FULL_KYC") {
        return <Navigate to="/kyc?redirect=/accounts/create" replace />;
    }
    return <Outlet />;
}