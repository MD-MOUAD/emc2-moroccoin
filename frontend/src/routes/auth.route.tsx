import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "@/hooks/use-auth";
import { Loader } from "lucide-react";

const AuthRoute = () => {
  const location = useLocation();
  const { data, isLoading } = useAuth();
  const user = data?.data?.user;

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-[rgba(255,255,255,.2)] dark:bg-background/50 text-2xl">
        <Loader size="30px" className="animate-spin" />
      </div>
    );
  }

  return user ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};

export default AuthRoute;
