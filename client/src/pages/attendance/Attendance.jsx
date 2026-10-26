import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/Layout";
import api from "../../services/api";

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function Attendance() {
  const [date, setDate] = useState(todayStr());
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadAttendance = async () => {
    setLoading(true);
    const res = await api.get(`/attendance?date=${date}`);
    setAttendance(res.data.attendance);
    setLoading(false);
  };

  useEffect(() => {
    loadAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const setStatus = (studentId, status) => {
    setAttendance((prev) =>
      prev.map((row) =>
        row.student._id === studentId ? { ...row, status } : row
      )
    );
  };

  const saveAttendance = async () => {
    setSaving(true);

    const records = attendance
      .filter((row) => row.status)
      .map((row) => ({
        student: row.student._id,
        status: row.status,
      }));

    await api.post("/attendance", { date, records });

    setSaving(false);
  };

  const presentCount = attendance.filter((a) => a.status === "Present").length;
  const absentCount = attendance.filter((a) => a.status === "Absent").length;
  const lateCount = attendance.filter((a) => a.status === "Late").length;

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Attendance</h2>

        <div className="d-flex align-items-center gap-2">
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <Link to="/attendance/report" className="btn btn-outline-primary">
            Monthly Report
          </Link>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : attendance.length === 0 ? (
        <div className="alert alert-info">
          No students found. Add students first.
        </div>
      ) : (
        <>
          <div className="row mb-3">
            <div className="col-md-4">
              <div className="card p-3 bg-white text-center">
                <small className="text-muted">Present</small>
                <h4 className="mb-0 text-success">{presentCount}</h4>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card p-3 bg-white text-center">
                <small className="text-muted">Absent</small>
                <h4 className="mb-0 text-danger">{absentCount}</h4>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card p-3 bg-white text-center">
                <small className="text-muted">Late</small>
                <h4 className="mb-0 text-warning">{lateCount}</h4>
              </div>
            </div>
          </div>

          <div className="table-responsive">
  <table className="table table-bordered bg-white">
    <thead>
      <tr>
        <th>Name</th>
        <th>Belt</th>
        <th style={{ width: "360px" }}>Status</th>
      </tr>
    </thead>

    <tbody>
      {attendance.map((row) => (
        <tr key={row.student._id}>
          <td>{row.student.fullName}</td>
          <td>{row.student.belt}</td>
          <td>
            <div className="btn-group w-100">
              <button
                className={`btn btn-sm ${
                  row.status === "Present"
                    ? "btn-success"
                    : "btn-outline-success"
                }`}
                onClick={() => setStatus(row.student._id, "Present")}
              >
                Present
              </button>

              <button
                className={`btn btn-sm ${
                  row.status === "Late"
                    ? "btn-warning"
                    : "btn-outline-warning"
                }`}
                onClick={() => setStatus(row.student._id, "Late")}
              >
                Late
              </button>

              <button
                className={`btn btn-sm ${
                  row.status === "Absent"
                    ? "btn-danger"
                    : "btn-outline-danger"
                }`}
                onClick={() => setStatus(row.student._id, "Absent")}
              >
                Absent
              </button>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
          <button
            className="btn btn-primary"
            onClick={saveAttendance}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </>
      )}
    </Layout>
  );
}

export default Attendance;