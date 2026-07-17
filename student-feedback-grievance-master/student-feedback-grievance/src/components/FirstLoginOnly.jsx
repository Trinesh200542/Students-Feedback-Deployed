
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const FirstLoginOnly = ({ children }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  if(
    currentUser?.role === "student" &&
    currentUser?.isFirstLogin &&
    location.pathname !== "/change-password"
  ){
    return <Navigate to="/change-password" replace />
  }

  if (
    currentUser.role === "student" &&
    !currentUser.isFirstLogin
  ) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default FirstLoginOnly;