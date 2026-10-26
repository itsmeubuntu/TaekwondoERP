import { useEffect, useState, useRef } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function percentageBadge(pct) {
  if (pct >= 85) return "bg-success";
  if (pct >= 60) return "bg-warning text-dark";
  return "bg-danger";
}

function MonthlyReport() {
  const [month, setMonth] = useState(currentMonth());
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const monthInputRef = useRef(null);

  const loadReport = async () => {
    setLoading(true);
    const res = await api.get(`/attendance/monthly-report?month=${month}`);
    setReport(res.data.report);
    setLoading(false);
  };

  useEffect(() => {
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Monthly Attendance Report</h2>

        <div className="input-group" style={{ maxWidth: 220 }}>
          <input
            ref={monthInputRef}
            type="month"
            className="form-control"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => monthInputRef.current?.showPicker?.()}
            title="Open calendar"
          >
            📅
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="table-responsive">
  <table className="table table-bordered bg-white">
    <thead>
      <tr>
        <th>Student</th>
        <th>Admission No.</th>
        <th>Belt</th>
        <th>Present</th>
        <th>Late</th>
        <th>Absent</th>
        <th>Days Marked</th>
        <th>Attendance %</th>
      </tr>
    </thead>

    <tbody>
      {report.map((row) => (
        <tr key={row.student._id}>
          <td>{row.student.fullName}</td>
          <td>{row.student.admissionNo}</td>
          <td>{row.student.belt}</td>
          <td className="text-success">{row.present}</td>
          <td className="text-warning">{row.late}</td>
          <td className="text-danger">{row.absent}</td>
          <td>{row.totalMarked}</td>
          <td>
            <span className={`badge ${percentageBadge(row.percentage)}`}>
              {row.percentage}%
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
      )}

      <p className="text-muted small mt-2">
        Attendance % = (Present + Late) / Total Days Marked. Late is counted
        as attended since the student was present in class.
      </p>
    </Layout>
  );
}

export default MonthlyReport;