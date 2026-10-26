import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";
import { fileUrl } from "../../utils/apiConfig";


function percentageBadge(pct) {
  if (pct >= 85) return "bg-success";
  if (pct >= 60) return "bg-warning text-dark";
  return "bg-danger";
}

function examBadge(result) {
  if (result === "Pass") return "bg-success";
  if (result === "Fail") return "bg-danger";
  return "bg-secondary";
}async function downloadCertificate(api, examId, certificateNo) {
  try {
    const res = await api.get(`/certificates/generate/${examId}`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${certificateNo}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    alert("Could not download certificate. Please try again.");
  }
}
async function viewCertificate(api, examId) {
  try {
    const res = await api.get(`/certificates/generate/${examId}`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(
      new Blob([res.data], { type: "application/pdf" })
    );
    window.open(url, "_blank");
  } catch (err) {
    alert("Could not open certificate. Please try again.");
  }
}
function Portal() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/portal/me");
        setData(res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load portal data."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="alert alert-danger">{error}</div>
      </Layout>
    );
  }

  const { student, attendance, fees, beltExams, certificates } = data;

  const photoUrl = student.photo
    ? fileUrl(student.photo)
    : null;

  return (
    <Layout>
      <h2 className="mb-4">My Portal</h2>

      <div className="card p-4 mb-4">
        <div className="d-flex align-items-center gap-4">
          <div
            className="border rounded bg-light d-flex align-items-center justify-content-center"
            style={{ width: 100, height: 100, overflow: "hidden" }}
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
            <h4 className="mb-1">{student.fullName}</h4>
            <span className="badge bg-secondary me-2">
              {student.admissionNo}
            </span>
            <span className="badge bg-info text-dark">
              Belt: {student.belt}
            </span>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card p-3 bg-white text-center shadow-sm">
            <small className="text-muted">Attendance %</small>
            <h4 className="mb-0">
              <span className={`badge ${percentageBadge(attendance.percentage)}`}>
                {attendance.percentage}%
              </span>
            </h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-3 bg-white text-center shadow-sm">
            <small className="text-muted">Present / Late / Absent</small>
            <h5 className="mb-0">
              {attendance.present} / {attendance.late} / {attendance.absent}
            </h5>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-3 bg-white text-center shadow-sm">
            <small className="text-muted">Total Paid</small>
            <h5 className="mb-0 text-success">Rs. {fees.totalPaid}</h5>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-3 bg-white text-center shadow-sm">
            <small className="text-muted">Outstanding Balance</small>
            <h5 className={`mb-0 ${fees.totalDue > 0 ? "text-danger" : "text-success"}`}>
              Rs. {fees.totalDue}
            </h5>
          </div>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Fee Payment History</h5>

        {fees.history.length === 0 ? (
          <p className="text-muted mb-0">No fee records yet.</p>
        ) : (
         <div className="table-responsive">
  <table className="table table-bordered bg-white mb-0">
    <thead>
      <tr>
        <th>Receipt No.</th>
        <th>Type</th>
        <th>Month</th>
        <th>Paid</th>
        <th>Due</th>
        <th>Status</th>
      </tr>
    </thead>

    <tbody>
      {fees.history.map((f) => (
        <tr key={f._id}>
          <td>{f.receiptNo}</td>
          <td>{f.feeType}</td>
          <td>{f.month}</td>
          <td>Rs. {f.amount}</td>
          <td>Rs. {f.dueAmount}</td>
          <td>{f.status}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
        )}
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Belt Exam History</h5>

        {beltExams.length === 0 ? (
          <p className="text-muted mb-0">No belt exams scheduled yet.</p>
        ) : (
          <div className="table-responsive">
  <table className="table table-bordered bg-white mb-0">
    <thead>
      <tr>
        <th>Current Belt</th>
        <th>Target Belt</th>
        <th>Exam Date</th>
        <th>Result</th>
      </tr>
    </thead>

    <tbody>
      {beltExams.map((exam) => (
        <tr key={exam._id}>
          <td>{exam.currentBelt}</td>
          <td>{exam.targetBelt}</td>
          <td>{new Date(exam.examDate).toLocaleDateString()}</td>
          <td>
            <span className={`badge ${examBadge(exam.result)}`}>
              {exam.result}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
        )}
      </div>

      <div className="card p-4">
        <h5 className="mb-3">Certificates</h5>

        {certificates.length === 0 ? (
          <p className="text-muted mb-0">No certificates issued yet.</p>
        ) : (
          <ul className="list-group">
            {certificates.map((c) => (
              <li
                key={c._id}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <div>
                  {c.belt} Belt — {c.certificateNo}
                  <span className="text-muted small ms-2">
                    {new Date(c.issueDate).toLocaleDateString()}
                  </span>
                </div>

               <div className="d-flex gap-2">
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => viewCertificate(api, c.beltExam)}
                  >
                    View
                  </button>

                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() =>
                      downloadCertificate(api, c.beltExam, c.certificateNo)
                    }
                  >
                    Download
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        
      </div>
    </Layout>
  );
}

export default Portal;