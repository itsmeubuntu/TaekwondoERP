import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Layout from "../../components/Layout";
import api from "../../services/api";
import { fileUrl } from "../../utils/apiConfig";

function statusBadge(status) {
  if (status === "Approved") return "bg-success";
  if (status === "Rejected") return "bg-danger";
  return "bg-warning text-dark";
}

const Row = ({ label, value }) => (
  <div className="col-md-4 mb-3">
    <div className="text-muted small">{label}</div>
    <div className="fw-semibold">{value || "-"}</div>
  </div>
);

function RegistrationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const res = await api.get(`/registrations/${id}`);
    setRegistration(res.data.registration);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const approve = async () => {
    if (!window.confirm("Approve this registration? This creates the student record and login.")) {
      return;
    }

    try {
      const res = await api.put(`/registrations/${id}/approve`);
      alert(`Approved. Admission No: ${res.data.student.admissionNo}`);
      navigate("/registrations/pending");
    } catch (err) {
      setError(err.response?.data?.message || "Could not approve registration.");
    }
  };

  const reject = async () => {
    const reason = window.prompt("Reason for rejection (optional):", "");
    if (reason === null) return;

    try {
      await api.put(`/registrations/${id}/reject`, { reason });
      navigate("/registrations/pending");
    } catch (err) {
      setError(err.response?.data?.message || "Could not reject registration.");
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  if (!registration) {
    return (
      <Layout>
        <div className="alert alert-danger">Registration not found.</div>
      </Layout>
    );
  }

  const photoUrl = registration.photo
    ? fileUrl(registration.photo)
    : null;

  const fullName = [registration.firstName, registration.middleName, registration.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link to="/registrations/pending" className="text-decoration-none">
            &larr; Back to Pending Registrations
          </Link>
          <h2 className="mt-2 mb-0">Registration Detail</h2>
        </div>

        {registration.status === "Pending" && (
          <div className="btn-group">
            <button className="btn btn-success" onClick={approve}>
              Approve
            </button>
            <button className="btn btn-danger" onClick={reject}>
              Reject
            </button>
          </div>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-4 mb-4">
        <div className="d-flex align-items-center gap-4">
          <div
            className="border rounded bg-light d-flex align-items-center justify-content-center"
            style={{ width: 110, height: 110, overflow: "hidden" }}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={fullName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span className="text-muted small">No Photo</span>
            )}
          </div>

          <div>
            <h3 className="mb-1">{fullName}</h3>
            <span className={`badge ${statusBadge(registration.status)}`}>
              {registration.status}
            </span>
            {registration.status === "Rejected" && registration.rejectionReason && (
              <div className="text-muted small mt-2">
                Reason: {registration.rejectionReason}
              </div>
            )}
            <div className="text-muted small mt-1">
              Applied {new Date(registration.createdAt).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Personal Information</h5>
        <div className="row">
          <Row label="Gender" value={registration.gender} />
          <Row
            label="Date of Birth"
            value={registration.dob ? new Date(registration.dob).toLocaleDateString() : ""}
          />
          <Row label="Blood Group" value={registration.bloodGroup} />
          <Row label="Nationality" value={registration.nationality} />
          <Row label="Citizenship No." value={registration.citizenshipNo} />
          <Row label="Email" value={registration.email} />
          <Row label="Phone" value={registration.phone} />
          <Row label="Username" value={registration.username} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Address</h5>
        <div className="row">
          <Row label="Permanent Address" value={registration.permanentAddress} />
          <Row label="Current Address" value={registration.currentAddress} />
          <Row label="District" value={registration.district} />
          <Row label="Municipality" value={registration.municipality} />
          <Row label="Ward" value={registration.ward} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Guardian Information</h5>
        <div className="row">
          <Row label="Father's Name" value={registration.fatherName} />
          <Row label="Mother's Name" value={registration.motherName} />
          <Row label="Guardian's Name" value={registration.guardianName} />
          <Row label="Guardian's Phone" value={registration.guardianPhone} />
          <Row label="Relation" value={registration.guardianRelation} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Medical Information</h5>
        <div className="row">
          <Row label="Allergies" value={registration.allergies} />
          <Row label="Medical Conditions" value={registration.medicalCondition} />
          <Row label="Emergency Contact" value={registration.emergencyContact} />
          <Row label="Emergency Phone" value={registration.emergencyPhone} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Academy Information</h5>
        <div className="row">
          <Row label="Previous Academy" value={registration.previousAcademy} />
          <Row label="Preferred Branch" value={registration.branch} />
          <Row
            label="Terms Accepted"
            value={registration.termsAccepted ? "Yes" : "No"}
          />
        </div>
      </div>
    </Layout>
  );
}

export default RegistrationDetail;