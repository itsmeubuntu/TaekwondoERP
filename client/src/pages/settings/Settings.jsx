import { useAuth } from "../../context/AuthContext";
import Layout from "../../components/Layout";
import { Link } from "react-router-dom";

function Settings() {
  const { user } = useAuth();

  return (
    <Layout>
      <h2 className="mb-4">Settings</h2>

      <div className="row">
        {/* Super Admin Only */}
        {user?.role === "super_admin" && (
          <div className="col-md-4 mb-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">👥 User Management</h5>
                <p className="card-text">
                  Create, edit, and manage system users. Assign roles and permissions.
                </p>
                <Link to="/settings/users" className="btn btn-primary btn-sm">
                  Manage Users
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* General Settings */}
        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">⚙️ General</h5>
              <p className="card-text">
                Configure general application settings.
              </p>
              <button className="btn btn-primary btn-sm" disabled>
                Coming Soon
              </button>
            </div>
          </div>
        </div>

        {/* Profile Settings */}
        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">👤 Profile</h5>
              <p className="card-text">
                Update your profile information and password.
              </p>
              <button className="btn btn-primary btn-sm" disabled>
                Coming Soon
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        {/* Role Information */}
        <div className="col-md-8">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Your Role & Permissions</h5>
              <div className="alert alert-info">
                <strong>Current Role:</strong> {user?.role?.replace("_", " ").toUpperCase()}
              </div>

              <h6>Available Actions:</h6>
              <ul>
                {user?.role === "super_admin" && (
                  <>
                    <li>✅ Create and manage all users</li>
                    <li>✅ Assign roles to users</li>
                    <li>✅ Reset user passwords</li>
                    <li>✅ Lock/unlock accounts</li>
                    <li>✅ View system statistics</li>
                    <li>✅ Access all modules</li>
                  </>
                )}
                {user?.role === "admin" && (
                  <>
                    <li>✅ Manage students</li>
                    <li>✅ Record attendance</li>
                    <li>✅ Process fees</li>
                    <li>✅ Approve registrations</li>
                    <li>✅ Manage notices</li>
                    <li>✅ View reports</li>
                  </>
                )}
                {user?.role === "instructor" && (
                  <>
                    <li>✅ View students</li>
                    <li>✅ Mark attendance</li>
                    <li>✅ View reports</li>
                    <li>✅ Manage notices</li>
                  </>
                )}
                {user?.role === "student" && (
                  <>
                    <li>✅ View personal profile</li>
                    <li>✅ View attendance</li>
                    <li>✅ View fees and payments</li>
                    <li>✅ Access portal</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Settings;