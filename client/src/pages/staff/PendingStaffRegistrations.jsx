import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function PendingStaffRegistrations() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get("/staff-registrations");
      setRequests(res.data.requests);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id) => {
    if (!window.confirm("Approve this staff application?")) return;

    try {
      await api.put(`/staff-registrations/${id}/approve`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to approve.");
    }
  };

  const reject = async (id) => {
    const reason = window.prompt("Reason for rejection (optional):", "");
    if (reason === null) return;

    try {
      await api.put(`/staff-registrations/${id}/reject`, { reason });
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reject.");
    }
  };

  const statusBadge = (status) => {
    if (status === "Approved") return "bg-success";
    if (status === "Rejected") return "bg-danger";
    return "bg-warning text-dark";
  };

  return (
    <Layout>
      <h2 className="mb-4">Staff Applications</h2>

      {loading ? (
        <p>Loading...</p>
      ) : requests.length === 0 ? (
        <div className="alert alert-info">No staff applications yet.</div>
      ) : (
        <table className="table table-bordered bg-white">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Requested Role</th>
              <th>Status</th>
              <th>Submitted</th>
              <th style={{ width: "180px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r._id}>
                <td>
                  {[r.firstName, r.middleName, r.lastName].filter(Boolean).join(" ")}
                </td>
                <td>{r.email}</td>
                <td>{r.phone}</td>
                <td className="text-capitalize">{r.requestedRole}</td>
                <td>
                  <span className={`badge ${statusBadge(r.status)}`}>
                    {r.status}
                  </span>
                </td>
                <td>
                  <small className="text-muted">
                    {new Date(r.createdAt).toLocaleString()}
                  </small>
                </td>
                <td>
                  {r.status === "Pending" ? (
                    <>
                      <button
                        className="btn btn-sm btn-success me-1"
                        onClick={() => approve(r._id)}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => reject(r._id)}
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <small className="text-muted">
                      Reviewed by {r.reviewedBy?.fullName || "-"}
                    </small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Layout>
  );
}

export default PendingStaffRegistrations;