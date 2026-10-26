import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showPasswordReset, setShowPasswordReset] = useState(null);
  const [resetPassword, setResetPassword] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "admin",
  });

  // Load users and stats
  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get("/users", {
          params: { search, role: filterRole, status: filterStatus },
        }),
        api.get("/users/stats"),
      ]);

      setUsers(usersRes.data.users || []);
      setStats(statsRes.data.stats);
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Error loading user data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterRole, filterStatus]);

  const handleAddUser = async () => {
    if (!formData.fullName || !formData.email || !formData.role) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const res = await api.post("/users", formData);
      alert(
        `User created! Temporary password: ${res.data.credentials.tempPassword}`
      );
      setFormData({ fullName: "", email: "", phone: "", role: "admin" });
      setShowAddForm(false);
      loadData();
    } catch (error) {
      alert("Error creating user: " + error.response?.data?.message);
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;

    try {
      await api.put(`/users/${editingUser._id}`, {
        fullName: editingUser.fullName,
        phone: editingUser.phone,
      });
      alert("User updated successfully");
      setEditingUser(null);
      loadData();
    } catch (error) {
      alert("Error updating user: " + error.response?.data?.message);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    if (!window.confirm(`Change role to ${newRole}?`)) return;

    try {
      await api.patch(`/users/${userId}/role`, { role: newRole });
      alert("Role changed successfully");
      loadData();
    } catch (error) {
      alert("Error changing role: " + error.response?.data?.message);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus =
      currentStatus === "active"
        ? "inactive"
        : currentStatus === "inactive"
        ? "locked"
        : "active";

    if (!window.confirm(`Change status to ${newStatus}?`)) return;

    try {
      await api.patch(`/users/${userId}/status`, { status: newStatus });
      alert("Status changed successfully");
      loadData();
    } catch (error) {
      alert("Error changing status: " + error.response?.data?.message);
    }
  };

  const handleResetPassword = async (userId) => {
    if (!window.confirm("Reset password for this user?")) return;

    try {
      const res = await api.post(`/users/${userId}/reset-password`);
      setResetPassword(res.data.credentials.tempPassword);
      setShowPasswordReset(userId);
    } catch (error) {
      alert("Error resetting password: " + error.response?.data?.message);
    }
  };

  const handleUnlockAccount = async (userId) => {
    if (!window.confirm("Unlock this account?")) return;

    try {
      await api.patch(`/users/${userId}/unlock`);
      alert("Account unlocked");
      loadData();
    } catch (error) {
      alert("Error unlocking account: " + error.response?.data?.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Delete this user? This action cannot be undone!"))
      return;

    try {
      await api.delete(`/users/${userId}`);
      alert("User deleted");
      loadData();
    } catch (error) {
      alert("Error deleting user: " + error.response?.data?.message);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "super_admin":
        return "danger";
      case "admin":
        return "primary";
      case "instructor":
        return "info";
      case "student":
        return "success";
      default:
        return "secondary";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "success";
      case "inactive":
        return "warning";
      case "locked":
        return "danger";
      default:
        return "secondary";
    }
  };

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>User Management</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? "Cancel" : "Add User"}
        </button>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="row mb-4">
          <div className="col-md-2">
            <div className="card p-3 bg-white text-center">
              <small className="text-muted">Total Users</small>
              <h4 className="mb-0">{stats.totalUsers}</h4>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card p-3 bg-white text-center">
              <small className="text-muted">Super Admins</small>
              <h4 className="mb-0">{stats.byRole.superAdmins}</h4>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card p-3 bg-white text-center">
              <small className="text-muted">Admins</small>
              <h4 className="mb-0">{stats.byRole.admins}</h4>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card p-3 bg-white text-center">
              <small className="text-muted">Instructors</small>
              <h4 className="mb-0">{stats.byRole.instructors}</h4>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card p-3 bg-white text-center">
              <small className="text-muted">Students</small>
              <h4 className="mb-0">{stats.byRole.students}</h4>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card p-3 bg-white text-center">
              <small className="text-muted">Active</small>
              <h4 className="mb-0">{stats.byStatus.active}</h4>
            </div>
          </div>
        </div>
      )}

      {/* Add User Form */}
      {showAddForm && (
        <div className="card p-4 mb-4 bg-light">
          <h5 className="mb-3">Create New User</h5>
          <div className="row g-2">
            <div className="col-md-3">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                placeholder="Enter full name"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="Enter email"
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Phone</label>
              <input
                type="text"
                className="form-control"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="Phone"
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Role *</label>
              <select
                className="form-control"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="admin">Admin</option>
                <option value="instructor">Instructor</option>
              </select>
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button
                className="btn btn-success w-100"
                onClick={handleAddUser}
              >
                Create User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-3 mb-4 bg-white">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-control"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="instructor">Instructor</option>
              <option value="student">Student</option>
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-control"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="locked">Locked</option>
            </select>
          </div>
          <div className="col-md-2">
            <button className="btn btn-outline-secondary w-100" onClick={loadData}>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Password Reset Modal */}
      {showPasswordReset && (
        <div className="alert alert-info alert-dismissible fade show">
          <strong>Password Reset:</strong> New temporary password is:{" "}
          <code>{resetPassword}</code>
          <button
            type="button"
            className="btn-close"
            onClick={() => {
              setShowPasswordReset(null);
              setResetPassword("");
            }}
          />
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="card p-4 mb-4 bg-light border-primary">
          <h5 className="mb-3">Edit User</h5>
          <div className="row g-2">
            <div className="col-md-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={editingUser.fullName}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, fullName: e.target.value })
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={editingUser.email}
                disabled
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Phone</label>
              <input
                type="text"
                className="form-control"
                value={editingUser.phone}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, phone: e.target.value })
                }
              />
            </div>
            <div className="col-md-3 d-flex align-items-end gap-2">
              <button
                className="btn btn-primary"
                onClick={handleUpdateUser}
              >
                Save
              </button>
              <button
                className="btn btn-outline-secondary"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Table */}
      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <div className="alert alert-info">No users found</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover bg-white">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Phone</th>
                <th>Last Login</th>
                <th style={{ width: "200px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>
                    <span
                      className={`badge bg-${getRoleColor(
                        user.role
                      )} cursor-pointer`}
                      title="Click to change role"
                      onClick={() => {
                        const roles = [
                          "admin",
                          "instructor",
                          "student",
                        ];
                        const currentIndex = roles.indexOf(user.role);
                        const nextRole =
                          roles[(currentIndex + 1) % roles.length];
                        handleChangeRole(user._id, nextRole);
                      }}
                    >
                      {user.role.replace("_", " ")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge bg-${getStatusColor(
                        user.status
                      )} cursor-pointer`}
                      title="Click to change status"
                      onClick={() =>
                        handleToggleStatus(user._id, user.status)
                      }
                    >
                      {user.status}
                    </span>
                  </td>
                  <td>{user.phone || "-"}</td>
                  <td>
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleDateString()
                      : "Never"}
                  </td>
                  <td>
                    <div className="btn-group btn-group-sm">
                      <button
                        className="btn btn-outline-primary"
                        onClick={() => setEditingUser(user)}
                        title="Edit user"
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-outline-warning"
                        onClick={() => handleResetPassword(user._id)}
                        title="Reset password"
                      >
                        Reset
                      </button>
                      {user.status === "locked" && (
                        <button
                          className="btn btn-outline-success"
                          onClick={() => handleUnlockAccount(user._id)}
                          title="Unlock account"
                        >
                          Unlock
                        </button>
                      )}
                      {user.role !== "super_admin" && (
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleDeleteUser(user._id)}
                          title="Delete user"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}

export default UserManagement;
