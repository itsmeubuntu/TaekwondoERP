import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";
import Layout from "../../components/Layout";
import { fileUrl } from "../../utils/apiConfig";

function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [creating, setCreating] = useState(false);
  const [credentials, setCredentials] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await api.get(`/students/${id}`);
      setStudent(res.data.student);
      setLoading(false);
    };

    load();
  }, [id]);

  const createLogin = async (role) => {
    const email = window.prompt(
      `Enter the email for this ${role}'s login:`
    );
    if (!email) return;

    setCreating(true);
    try {
      const res = await api.post("/auth/create-portal-login", {
        studentId: student._id,
        role,
        email,
      });
      setCredentials(res.data.credentials);
    } catch (err) {
      alert(err.response?.data?.message || "Could not create login.");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout>
        <div className="alert alert-danger">Student not found.</div>
      </Layout>
    );
  }

  const photoUrl = student.photo
   ? fileUrl(student.photo)
    : null;

  const Row = ({ label, value }) => (
    <div className="col-md-4 mb-3">
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{value || "-"}</div>
    </div>
  );

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Student Profile</h2>

        <div>
          <button
            className="btn btn-outline-secondary me-2"
            disabled={creating}
            onClick={() => createLogin("student")}
          >
            Create Student Login
          </button>

          <button
            className="btn btn-outline-secondary me-2"
            disabled={creating}
            onClick={() => createLogin("parent")}
          >
            Create Parent Login
          </button>

          <Link to={`/students/edit/${student._id}`} className="btn btn-primary">
            Edit Student
          </Link>
        </div>
      </div>

      {credentials && (
        <div className="alert alert-success">
          Login created — share these credentials with them:
          <br />
          <strong>Email:</strong> {credentials.email} &nbsp;|&nbsp;
          <strong>Temp Password:</strong> {credentials.tempPassword}
        </div>
      )}

      <div className="card p-4 mb-4">
        <div className="d-flex align-items-center gap-4 mb-3">
          <div
            className="border rounded bg-light d-flex align-items-center justify-content-center"
            style={{ width: 110, height: 110, overflow: "hidden" }}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={student.fullName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span className="text-muted small">No Photo</span>
            )}
          </div>

          <div>
            <h3 className="mb-1">{student.fullName}</h3>
            <span className="badge bg-secondary me-2">
              {student.admissionNo}
            </span>
            <span className="badge bg-info text-dark me-2">
              Belt: {student.belt}
            </span>
            <span
              className={`badge ${
                student.status === "Active" ? "bg-success" : "bg-danger"
              }`}
            >
              {student.status}
            </span>
          </div>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Personal Information</h5>
        <div className="row">
          <Row label="Nepali Name" value={student.nepaliName} />
          <Row label="Gender" value={student.gender} />
          <Row
            label="Date of Birth"
            value={student.dob ? new Date(student.dob).toLocaleDateString() : ""}
          />
          <Row label="Blood Group" value={student.bloodGroup} />
          <Row label="Nationality" value={student.nationality} />
          <Row label="Citizenship No." value={student.citizenshipNo} />
          <Row label="Email" value={student.email} />
          <Row label="Phone" value={student.phone} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Address</h5>
        <div className="row">
          <Row label="Permanent Address" value={student.permanentAddress} />
          <Row label="Current Address" value={student.currentAddress} />
          <Row label="District" value={student.district} />
          <Row label="Municipality" value={student.municipality} />
          <Row label="Ward" value={student.ward} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Guardian Information</h5>
        <div className="row">
          <Row label="Father's Name" value={student.fatherName} />
          <Row label="Mother's Name" value={student.motherName} />
          <Row label="Guardian's Name" value={student.guardianName} />
          <Row label="Guardian's Phone" value={student.guardianPhone} />
          <Row label="Relation" value={student.guardianRelation} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Medical Information</h5>
        <div className="row">
          <Row label="Allergies" value={student.allergies} />
          <Row label="Medical Conditions" value={student.medicalCondition} />
          <Row label="Emergency Contact" value={student.emergencyContact} />
          <Row label="Emergency Phone" value={student.emergencyPhone} />
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Taekwondo Information</h5>
        <div className="row">
          <Row label="Instructor" value={student.instructor} />
          <Row label="Branch" value={student.branch} />
          <Row label="Previous Academy" value={student.previousAcademy} />
          <Row
            label="Join Date"
            value={
              student.joinDate
                ? new Date(student.joinDate).toLocaleDateString()
                : ""
            }
          />
        </div>
      </div>
    </Layout>
  );
}

export default StudentProfile;