import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, requiredRole, allowPasswordChange = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword && !allowPasswordChange) {
    return <Navigate to="/change-password" replace />;
  }

  // Check role if required
  if (requiredRole) {
    const userRole = user.role;
    const hasRole = Array.isArray(requiredRole)
      ? requiredRole.includes(userRole)
      : userRole === requiredRole;

    if (!hasRole) {
      return (
        <div className="d-flex justify-content-center align-items-center vh-100">
          <div className="alert alert-danger">
            <h4>Access Denied</h4>
            <p>Your role ({userRole}) doesn't have access to this page.</p>
            <a href="/" className="btn btn-primary">
              Go to Dashboard
            </a>
          </div>
        </div>
      );
    }
  }

  return children;
}

export default ProtectedRoute;