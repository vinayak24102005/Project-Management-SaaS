import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loading } from "./Status";

function ProtectedRoute({ guestOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="grid min-h-screen place-items-center"><Loading /></div>;
  if (guestOnly && user) return <Navigate to="/" replace />;
  if (!guestOnly && !user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export default ProtectedRoute;
