import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Layout from "../../components/Layout";

const BELTS = [
  "White",
  "Yellow",
  "Yellow-Green",
  "Green",
  "Green-Blue",
  "Blue",
  "Blue-Red",
  "Red",
  "Red-Black",
  "Black",
];

function StudentEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await api.get(`/students/${id}`);
      const s = res.data.student;

      setForm({
        fullName: s.fullName || "",
        nepaliName: s.nepaliName || "",
        gender: s.gender || "",
        dob: s.dob ? s.dob.split("T")[0] : "",
        bloodGroup: s.bloodGroup || "",
        nationality: s.nationality || "",
        citizenshipNo: s.citizenshipNo || "",
        email: s.email || "",
        phone: s.phone || "",
        permanentAddress: s.permanentAddress || "",
        currentAddress: s.currentAddress || "",
        district: s.district || "",
        municipality: s.municipality || "",
        ward: s.ward || "",
        fatherName: s.fatherName || "",
        motherName: s.motherName || "",
        guardianName: s.guardianName || "",
        guardianPhone: s.guardianPhone || "",
        guardianRelation: s.guardianRelation || "",
        allergies: s.allergies || "",
        medicalCondition: s.medicalCondition || "",
        emergencyContact: s.emergencyContact || "",
        emergencyPhone: s.emergencyPhone || "",
        belt: s.belt || "White",
        instructor: s.instructor || "",
        branch: s.branch || "",
        previousAcademy: s.previousAcademy || "",
        status: s.status || "Active",
      });
    };

    load();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (photo) {
        data.append("photo", photo);
      }

      await api.put(`/students/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      navigate(`/students/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <h2 className="mb-4">Edit Student</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card p-4 mb-4">
          <h5 className="mb-3">Replace Photo (optional)</h5>
          <input
            type="file"
            accept="image/png, image/jpeg"
            className="form-control"
            style={{ maxWidth: 300 }}
            onChange={(e) => setPhoto(e.target.files[0])}
          />
        </div>

        <div className="card p-4 mb-4">
          <h5 className="mb-3">Personal Information</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Full Name *</label>
              <input
                className="form-control"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Nepali Name</label>
              <input
                className="form-control"
                name="nepaliName"
                value={form.nepaliName}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Gender *</label>
              <select
                className="form-control"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                className="form-control"
                name="dob"
                value={form.dob}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Phone *</label>
              <input
                className="form-control"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Email</label>
              <input
                className="form-control"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Belt</label>
              <select
                className="form-control"
                name="belt"
                value={form.belt}
                onChange={handleChange}
              >
                {BELTS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">Status</label>
              <select
                className="form-control"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-4 mb-4">
          <h5 className="mb-3">Guardian Information</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Father's Name</label>
              <input
                className="form-control"
                name="fatherName"
                value={form.fatherName}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Mother's Name</label>
              <input
                className="form-control"
                name="motherName"
                value={form.motherName}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Guardian's Phone</label>
              <input
                className="form-control"
                name="guardianPhone"
                value={form.guardianPhone}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="card p-4 mb-4">
          <h5 className="mb-3">Medical Information</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Allergies</label>
              <input
                className="form-control"
                name="allergies"
                value={form.allergies}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Emergency Contact Phone</label>
              <input
                className="form-control"
                name="emergencyPhone"
                value={form.emergencyPhone}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary px-4" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </Layout>
  );
}

export default StudentEdit;