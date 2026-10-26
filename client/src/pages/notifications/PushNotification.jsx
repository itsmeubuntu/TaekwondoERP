import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const TYPES = ["General", "Fee", "Exam", "Attendance", "Birthday"];
const ROLES = ["admin", "instructor", "student", "parent"];

function typeBadge(type) {
  if (type === "Fee") return "bg-warning text-dark";
  if (type === "Exam") return "bg-info text-dark";
  if (type === "Attendance") return "bg-primary";
  if (type === "Birthday") return "bg-pink";
  return "bg-secondary";
}

function recipientLabel(n) {
  if (n.recipientType === "All") return "Everyone";
  if (n.recipientType === "Role") return `Role: ${n.recipientRole}`;
  if (n.recipientType === "Student") {
    return `Student: ${n.recipientUser?.fullName || "Unknown"}`;
  }
  return n.recipientType;
}

function PushNotification() {
  const { user } = useAuth();

 const canManage =
  user &&
  (user.role === "super_admin" ||
    user.role === "admin" ||
    user.role === "instructor");

  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [accounts, setAccounts] = useState([]);
  const [accountSearch, setAccountSearch] = useState("");

  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "General",
    recipientType: "All",
    recipientRole: "student",
    studentUserId: "",
  });

  const loadSent = async () => {
    try {
      const res = await api.get("/notifications/sent");
      setSent(res.data.notifications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAccounts = async () => {
    try {
      const res = await api.get("/notifications/student-accounts");
      setAccounts(res.data.accounts);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!canManage) {
      setLoading(false);
      return;
    }

    loadSent();
    loadAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({
      title: "",
      message: "",
      type: "General",
      recipientType: "All",
      recipientRole: "student",
      studentUserId: "",
    });
    setAccountSearch("");
  };

  const sendNotification = async () => {
    if (!form.title || !form.message) {
      alert("Please fill in a title and message.");
      return;
    }

    if (form.recipientType === "Student" && !form.studentUserId) {
      alert("Please pick a student to send this to.");
      return;
    }

    setSending(true);

    try {
      await api.post("/notifications", form);
      resetForm();
      loadSent();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send notification.");
    } finally {
      setSending(false);
    }
  };

  const deleteNotification = async (id) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      await api.delete(`/notifications/${id}`);
      setSent((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete notification.");
    }
  };

  const filteredAccounts = accounts.filter((a) => {
    const term = accountSearch.toLowerCase();
    const studentName = a.linkedStudent?.fullName?.toLowerCase() || "";
    const admissionNo = a.linkedStudent?.admissionNo?.toLowerCase() || "";
    return (
      !term ||
      a.fullName?.toLowerCase().includes(term) ||
      a.email?.toLowerCase().includes(term) ||
      studentName.includes(term) ||
      admissionNo.includes(term)
    );
  });

  if (!canManage) {
    return (
      <Layout>
        <div className="container-fluid">
          <div className="alert alert-danger">
            You don't have permission to push notifications.
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-fluid">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Push Notification</h2>
        </div>

        <div className="card shadow-sm mb-4">
          <div className="card-header">
            <strong>Compose Notification</strong>
          </div>

          <div className="card-body">

            <input
              className="form-control mb-3"
              placeholder="Notification Title"
              name="title"
              value={form.title}
              onChange={handleChange}
            />

            <textarea
              rows="4"
              className="form-control mb-3"
              placeholder="Write your message..."
              name="message"
              value={form.message}
              onChange={handleChange}
            />

            <div className="row mb-3">
              <div className="col-md-4">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label">Send To</label>
                <select
                  className="form-select"
                  name="recipientType"
                  value={form.recipientType}
                  onChange={handleChange}
                >
                  <option value="All">Everyone</option>
                  <option value="Role">Specific Role</option>
                  <option value="Student">Specific Student</option>
                </select>
              </div>

              {form.recipientType === "Role" && (
                <div className="col-md-4">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    name="recipientRole"
                    value={form.recipientRole}
                    onChange={handleChange}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {form.recipientType === "Student" && (
              <div className="mb-3">
                <label className="form-label">Student</label>

                <input
                  className="form-control mb-2"
                  placeholder="Search by name, admission no. or email..."
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                />

                <select
                  className="form-select"
                  name="studentUserId"
                  value={form.studentUserId}
                  onChange={handleChange}
                  size={Math.min(6, Math.max(3, filteredAccounts.length))}
                >
                  <option value="" disabled>
                    -- Select a student account --
                  </option>
                  {filteredAccounts.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.linkedStudent?.fullName || a.fullName}
                      {a.linkedStudent?.admissionNo
                        ? ` (${a.linkedStudent.admissionNo})`
                        : ""}{" "}
                      — {a.email}
                    </option>
                  ))}
                </select>

                {filteredAccounts.length === 0 && (
                  <small className="text-muted">
                    No matching student accounts.
                  </small>
                )}
              </div>
            )}

            <button
              className="btn btn-primary"
              onClick={sendNotification}
              disabled={sending}
            >
              {sending ? "Sending..." : "Push Notification"}
            </button>

          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-header">
            <strong>Sent History</strong>
          </div>

          <div className="card-body">
            {loading ? (
              <h5>Loading...</h5>
            ) : sent.length === 0 ? (
              <div className="alert alert-info mb-0">
                No notifications sent yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Message</th>
                      <th>Type</th>
                      <th>Recipient</th>
                      <th>Sent By</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sent.map((n) => (
                      <tr key={n._id}>
                        <td>{n.title}</td>
                        <td
                          style={{
                            maxWidth: "260px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                          title={n.message}
                        >
                          {n.message}
                        </td>
                        <td>
                          <span className={`badge ${typeBadge(n.type)}`}>
                            {n.type}
                          </span>
                        </td>
                        <td>{recipientLabel(n)}</td>
                        <td>{n.createdBy?.fullName || "-"}</td>
                        <td>
                          <small className="text-muted">
                            {new Date(n.createdAt).toLocaleString()}
                          </small>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => deleteNotification(n._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </Layout>
  );
}

export default PushNotification;