import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

function StudentRegistration() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    nepaliName: "",
    gender: "",
    dob: "",
    bloodGroup: "",
    nationality: "Nepali",
    citizenshipNo: "",
    email: "",
    phone: "",

    permanentAddress: "",
    currentAddress: "",
    district: "",
    municipality: "",
    ward: "",

    fatherName: "",
    motherName: "",
    guardianName: "",
    guardianPhone: "",
    guardianRelation: "",

    allergies: "",
    medicalCondition: "",
    emergencyContact: "",
    emergencyPhone: "",

    belt: "White",
    instructor: "",
    branch: "",
    previousAcademy: "",

    agreed: false,
    signature: "",
  });

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.fullName || !form.gender || !form.phone) {
      setError("Full name, gender and phone are required.");
      return;
    }

    if (!form.agreed) {
      setError("You must accept the legal agreement to register the student.");
      return;
    }

    if (!form.signature) {
      setError("Digital signature (guardian/student full name) is required.");
      return;
    }

    setSaving(true);

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      data.append("agreementDate", new Date().toISOString());

      if (photo) {
        data.append("photo", photo);
      }

      const res = await api.post("/students", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess(
        `Student registered successfully. Admission No: ${res.data.student.admissionNo}`
      );

      setTimeout(() => navigate("/students"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <h2 className="mb-4">Student Registration</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card p-4 mb-4">
          <h5 className="mb-3">Student Photo</h5>

          <div className="d-flex align-items-center gap-3">
            <div
              className="border rounded d-flex align-items-center justify-content-center bg-light"
              style={{ width: 100, height: 100, overflow: "hidden" }}
            >
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Preview"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span className="text-muted small">No Photo</span>
              )}
            </div>

            <input
              type="file"
              accept="image/png, image/jpeg"
              className="form-control"
              style={{ maxWidth: 300 }}
              onChange={handlePhotoChange}
            />
          </div>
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
                <option value="">Select</option>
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

            <div className="col-md-2">
              <label className="form-label">Blood Group</label>
              <input
                className="form-control"
                name="bloodGroup"
                placeholder="e.g. B+"
                value={form.bloodGroup}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Nationality</label>
              <input
                className="form-control"
                name="nationality"
                value={form.nationality}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Citizenship No.</label>
              <input
                className="form-control"
                name="citizenshipNo"
                value={form.citizenshipNo}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Phone *</label>
              <input
                className="form-control"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        <div className="card p-4 mb-4">
          <h5 className="mb-3">Address</h5>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Permanent Address</label>
              <input
                className="form-control"
                name="permanentAddress"
                value={form.permanentAddress}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Current Address</label>
              <input
                className="form-control"
                name="currentAddress"
                value={form.currentAddress}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">District</label>
              <input
                className="form-control"
                name="district"
                value={form.district}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Municipality</label>
              <input
                className="form-control"
                name="municipality"
                value={form.municipality}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Ward No.</label>
              <input
                className="form-control"
                name="ward"
                value={form.ward}
                onChange={handleChange}
              />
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
              <label className="form-label">Guardian's Name</label>
              <input
                className="form-control"
                name="guardianName"
                value={form.guardianName}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Guardian's Phone</label>
              <input
                className="form-control"
                name="guardianPhone"
                value={form.guardianPhone}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Relation to Student</label>
              <input
                className="form-control"
                name="guardianRelation"
                placeholder="e.g. Father, Mother, Uncle"
                value={form.guardianRelation}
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
              <label className="form-label">Medical Conditions</label>
              <input
                className="form-control"
                name="medicalCondition"
                value={form.medicalCondition}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Emergency Contact Name</label>
              <input
                className="form-control"
                name="emergencyContact"
                value={form.emergencyContact}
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

        <div className="card p-4 mb-4">
          <h5 className="mb-3">Taekwondo Information</h5>

          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Starting Belt</label>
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
              <label className="form-label">Instructor</label>
              <input
                className="form-control"
                name="instructor"
                value={form.instructor}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Branch</label>
              <input
                className="form-control"
                name="branch"
                value={form.branch}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Previous Academy</label>
              <input
                className="form-control"
                name="previousAcademy"
                value={form.previousAcademy}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="card p-4 mb-4">
          <h5 className="mb-3">Legal Agreement</h5>

          <p className="text-muted" style={{ fontSize: "0.95rem" }}>
            म/हामी माथि उल्लेखित विद्यार्थीलाई यस ताइक्वान्डो एकेडेमीमा भर्ना
            गर्न सहमत छौं। तालिमको क्रममा हुन सक्ने साधारण चोटपटकको लागि
            एकेडेमी जिम्मेवार हुने छैन, र माथि दिइएको जानकारी सत्य र सही छ भनी
            प्रमाणित गर्दछौं।
          </p>
          <p className="text-muted fst-italic" style={{ fontSize: "0.85rem" }}>
            (I/We agree to enroll the above student in this Taekwondo
            Academy. The academy will not be held responsible for ordinary
            injuries during training, and I confirm the information provided
            above is true and accurate.)
          </p>

          <div className="form-check mt-2 mb-3">
            <input
              type="checkbox"
              className="form-check-input"
              id="agreed"
              name="agreed"
              checked={form.agreed}
              onChange={handleChange}
            />
            <label className="form-check-label" htmlFor="agreed">
              I have read and agree to the terms above.
            </label>
          </div>

          <label className="form-label">
            Digital Signature (type guardian's / student's full legal name) *
          </label>
          <input
            className="form-control"
            style={{ fontFamily: "cursive", fontSize: "1.2rem" }}
            name="signature"
            placeholder="Type full name as signature"
            value={form.signature}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn btn-primary px-4" disabled={saving}>
          {saving ? "Registering..." : "Register Student"}
        </button>
      </form>
    </Layout>
  );
}

export default StudentRegistration;