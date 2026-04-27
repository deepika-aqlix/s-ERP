import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { fetchMe, getAccessToken, setStoredAuthUser } from "@/lib/auth";

export function ProtectedRoute() {
  const location = useLocation();
  const [status, setStatus] = useState<"checking" | "allowed" | "denied">("checking");

  useEffect(() => {
    const validate = async () => {
      const token = getAccessToken();
      if (!token) {
        setStatus("denied");
        return;
      }

      try {
        const user = await fetchMe();
        setStoredAuthUser(user);
        setStatus("allowed");
      } catch {
        setStatus("denied");
      }
    };

    validate();
  }, []);

  if (status === "checking") {
    return <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">Checking session...</div>;
  }

  if (status === "denied") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
