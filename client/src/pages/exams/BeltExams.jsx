import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function BeltExams() {
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);

  const [form, setForm] = useState({
    student: "",
    examDate: "",
    remarks: "",
  });

  const [eligibility, setEligibility] = useState(null);
  const [error, setError] = useState("");

  const loadAll = async () => {
    const [studentsRes, examsRes] = await Promise.all([
      api.get("/students"),
      api.get("/belt-exams"),
    ]);

    setStudents(studentsRes.data.students);
    setExams(examsRes.data.exams);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setError("");

    if (name === "student" && value) {
      const res = await api.get(`/belt-exams/next-belt/${value}`);
      setEligibility(res.data);
    } else if (name === "student") {
      setEligibility(null);
    }
  };

  const saveExam = async () => {
    if (!form.student || !form.examDate) return;

    setError("");

    try {
      await api.post("/belt-exams", form);

      setForm({ student: "", examDate: "", remarks: "" });
      setEligibility(null);

      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not schedule exam.");
    }
  };

  const setResult = async (id, result) => {
    await api.put(`/belt-exams/${id}/result`, { result });
    loadAll();
  };
const openCertificate = async (examId, action = "view") => {
  try {
    const res = await api.get(`/certificates/generate/${examId}`, {
      responseType: "blob",
    });

    const pdfBlob = new Blob([res.data], {
      type: "application/pdf",
    });

    const pdfUrl = URL.createObjectURL(pdfBlob);

    if (action === "view") {
      window.open(pdfUrl, "_blank");
      return;
    }

    if (action === "download") {
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `Certificate-${examId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }

    if (action === "print") {
      const printWindow = window.open(pdfUrl);

      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    }

  } catch (err) {
    console.error(err);
    alert("Certificate generation failed.");
  }
};
  const badgeClass = (result) => {
    if (result === "Pass") return "bg-success";
    if (result === "Fail") return "bg-danger";
    return "bg-secondary";
  };

  return (
    <Layout>
      <h2 className="mb-4">Belt Exams</h2>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Schedule an Exam</h5>

        <p className="text-muted small">
          The target belt is determined automatically from the student's
          current belt in the official promotion order — it is never picked
          manually.
        </p>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <div className="row g-2">
          <div className="col-md-4">
            <label className="form-label">Student</label>
            <select
              className="form-control"
              name="student"
              value={form.student}
              onChange={handleChange}
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} ({s.belt})
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Next Eligible Belt</label>
            <input
              className="form-control"
              value={
                eligibility
                  ? eligibility.nextBelt || "Already at highest belt"
                  : ""
              }
              disabled
              readOnly
            />
          </div>

          <div className="col-md-2">
            <label className="form-label">Exam Date</label>
            <input
              type="date"
              className="form-control"
              name="examDate"
              value={form.examDate}
              onChange={handleChange}
              min="2015-01-01"
              max={new Date(new Date().setFullYear(new Date().getFullYear() + 1))
                .toISOString()
                .slice(0, 10)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Remarks (optional)</label>
            <input
              className="form-control"
              name="remarks"
              value={form.remarks}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-2">
            <button
              className="btn btn-primary w-100"
              onClick={saveExam}
              disabled={eligibility && !eligibility.nextBelt}
            >
              Schedule
            </button>
          </div>
        </div>
      </div>

     <div className="table-responsive">
  <table className="table table-bordered bg-white">
    <thead>
      <tr>
        <th>Student</th>
        <th>Current Belt</th>
        <th>Target Belt</th>
        <th>Exam Date</th>
        <th>Result</th>
        <th style={{ width: "220px" }}>Action</th>
      </tr>
    </thead>

    <tbody>
      {exams.map((exam) => (
        <tr key={exam._id}>
          <td>{exam.student?.fullName}</td>

          <td>{exam.currentBelt}</td>

          <td>{exam.targetBelt}</td>

          <td>{new Date(exam.examDate).toLocaleDateString()}</td>

          <td>
            <span className={`badge ${badgeClass(exam.result)}`}>
              {exam.result}
            </span>
          </td>

          <td>
            <div className="btn-group">
              <button
                className="btn btn-sm btn-outline-success"
                onClick={() => setResult(exam._id, "Pass")}
              >
                Pass
              </button>

              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => setResult(exam._id, "Fail")}
              >
                Fail
              </button>

              {exam.result === "Pass" && (
                <>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => openCertificate(exam._id, "view")}
                  >
                    View
                  </button>

                  <button
                    className="btn btn-sm btn-outline-success"
                    onClick={() => openCertificate(exam._id, "download")}
                  >
                    Download
                  </button>

                  <button
                    className="btn btn-sm btn-outline-dark"
                    onClick={() => openCertificate(exam._id, "print")}
                  >
                    Print
                  </button>
                </>
              )}
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </Layout>
  );
}

export default BeltExams;