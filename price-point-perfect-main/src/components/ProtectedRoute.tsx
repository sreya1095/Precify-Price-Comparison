import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  // If the app is still checking the database, show nothing (or a loading spinner)
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  // If there is no user, kick them to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If everything is fine, show the page they wanted
  return <>{children}</>;
};