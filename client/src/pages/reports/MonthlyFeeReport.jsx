import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function MonthlyFeeReport() {
  const [report, setReport] = useState({
    summary: {},
    records: [],
  });

  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [loading, setLoading] = useState(false);

  const loadReport = async () => {
    try {
      setLoading(true);

      const res = await api.get(
        `/fees/monthly-report?month=${month}`
      );

      setReport(res.data);
    } catch (err) {
      console.log(err);
      alert("Could not load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [month]);

  const printReport = () => {
    window.print();
  };

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Monthly Fee Report</h2>

        <button
          className="btn btn-dark"
          onClick={printReport}
        >
          Print Report
        </button>
      </div>

      <div className="row mb-4">

        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h6>Total Collection</h6>
              <h3>
                Rs. {report.summary.totalCollection || 0}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h6>Students Paid</h6>
              <h3>
                {report.summary.studentsPaid || 0}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card bg-danger text-white">
            <div className="card-body">
              <h6>Pending Amount</h6>
              <h3>
                Rs. {report.summary.pendingAmount || 0}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card bg-warning">
            <div className="card-body">
              <h6>Pending Students</h6>
              <h3>
                {report.summary.pendingStudents || 0}
              </h3>
            </div>
          </div>
        </div>

      </div>

      <div className="card mb-3">
        <div className="card-body">

          <div className="row">

            <div className="col-md-3">
              <label>Select Month</label>

              <input
                type="month"
                className="form-control"
                value={month}
                onChange={(e) =>
                  setMonth(e.target.value)
                }
              />
            </div>

          </div>

        </div>
      </div>

      <div className="card">

        <div className="card-body">

          {loading ? (
            <h5>Loading...</h5>
          ) : (
            <table className="table table-bordered table-hover">

              <thead>

                <tr>

                  <th>Receipt</th>

                  <th>Admission</th>

                  <th>Student</th>

                  <th>Belt</th>

                  <th>Fee Type</th>

                  <th>Month</th>

                  <th>Total</th>

                  <th>Discount</th>

                  <th>Paid</th>

                  <th>Due</th>

                  <th>Date</th>

                </tr>

              </thead>

              <tbody>

                {report.records?.map((fee) => (

                  <tr key={fee._id}>

                    <td>{fee.receiptNo}</td>

                    <td>{fee.student?.admissionNo}</td>

                    <td>{fee.student?.fullName}</td>

                    <td>{fee.student?.belt}</td>

                    <td>{fee.feeType}</td>

                    <td>{fee.month}</td>

                    <td>Rs. {fee.totalAmount}</td>

                    <td>Rs. {fee.discount}</td>

                    <td>Rs. {fee.amount}</td>

                    <td>
                      <span
                        className={
                          fee.dueAmount > 0
                            ? "text-danger"
                            : "text-success"
                        }
                      >
                        Rs. {fee.dueAmount}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        fee.paidOn
                      ).toLocaleDateString()}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>
          )}

        </div>

      </div>

    </Layout>
  );
}

export default MonthlyFeeReport;