import { Navigate, useLocation } from "react-router-dom";
import { AUTH_TOKEN_KEY } from "../utils/api";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  return localStorage.getItem(AUTH_TOKEN_KEY)
    ? children
    : <Navigate to="/login" replace state={{ from: location }} />;
}
