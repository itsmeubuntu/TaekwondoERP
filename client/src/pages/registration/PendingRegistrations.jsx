import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";
import { Link } from "react-router-dom";
import { fileUrl } from "../../utils/apiConfig";

const STATUSES = ["All", "Pending", "Approved", "Rejected"];

function statusBadge(status) {
  if (status === "Approved") return "bg-success";
  if (status === "Rejected") return "bg-danger";
  return "bg-warning text-dark";
}

function PendingRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Pending");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);

    const res = await api.get("/registrations", {
      params: { search, status, page, limit },
    });

    setRegistrations(res.data.registrations);
    setTotal(res.data.total);
    setTotalPages(res.data.totalPages);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, page]);

  const runSearch = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const approve = async (id) => {
    if (!window.confirm("Approve this registration? This creates the student record and login.")) {
      return;
    }

    try {
      const res = await api.put(`/registrations/${id}/approve`);
      alert(
        `Approved. Admission No: ${res.data.student.admissionNo}. The student can now log in with the email and password they registered with.`
      );
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not approve registration.");
    }
  };

  const reject = async (id) => {
    const reason = window.prompt("Reason for rejection (optional):", "");
    if (reason === null) return; // cancelled

    try {
      await api.put(`/registrations/${id}/reject`, { reason });
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not reject registration.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Permanently delete this registration record?")) return;

    try {
      await api.delete(`/registrations/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete registration.");
    }
  };

  return (
    <Layout>
      <h2 className="mb-4">Pending Registrations</h2>

      <form className="row g-2 mb-4" onSubmit={runSearch}>
        <div className="col-md-4">
          <input
            className="form-control"
            placeholder="Search by name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-3">
          <select
            className="form-control"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-2">
          <button type="submit" className="btn btn-primary w-100">
            Search
          </button>
        </div>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : registrations.length === 0 ? (
        <div className="alert alert-info">No registrations found.</div>
      ) : (
        <>
          <div className="table-responsive">
  <table className="table table-bordered bg-white">
    <thead>
      <tr>
        <th>Photo</th>
        <th>Full Name</th>
        <th>Phone</th>
        <th>Email</th>
        <th>Applied Date</th>
        <th>Status</th>
        <th style={{ width: "260px" }}>Actions</th>
      </tr>
    </thead>

    <tbody>
      {registrations.map((r) => (
        <tr key={r._id}>
          <td>
            {r.photo ? (
              <img
                src={fileUrl(r.photo)}
                alt={r.firstName}
                style={{ width: 40, height: 40, objectFit: "cover", borderRadius: "50%" }}
              />
            ) : (
              <span className="text-muted small">No Photo</span>
            )}
          </td>
          <td>
            {r.firstName} {r.middleName} {r.lastName}
          </td>
          <td>{r.phone}</td>
          <td>{r.email}</td>
          <td>{new Date(r.createdAt).toLocaleDateString()}</td>
          <td>
            <span className={`badge ${statusBadge(r.status)}`}>
              {r.status}
            </span>
            {r.status === "Rejected" && r.rejectionReason && (
              <div className="small text-muted mt-1">
                {r.rejectionReason}
              </div>
            )}
          </td>
          <td>
            <div className="btn-group">
              <Link
                to={`/registrations/${r._id}`}
                className="btn btn-sm btn-outline-primary"
              >
                View
              </Link>

              {r.status === "Pending" && (
                <>
                  <button
                    className="btn btn-sm btn-outline-success"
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
              )}

              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => remove(r._id)}
              >
                Delete
              </button>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

          <div className="d-flex justify-content-between align-items-center">
            <span className="text-muted small">
              {total} total application(s) — page {page} of {totalPages}
            </span>

            <div className="btn-group">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}

export default PendingRegistrations;