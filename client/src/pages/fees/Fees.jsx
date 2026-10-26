import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

const FEE_TYPES = ["Monthly", "Admission", "Exam", "Other"];

function statusBadgeClass(status) {
  if (status === "Paid") return "bg-success";
  if (status === "Partial") return "bg-warning text-dark";
  return "bg-danger";
}

function printReceipt(fee) {
  const win = window.open("", "_blank", "width=420,height=600");

  const due = fee.totalAmount - fee.discount - fee.amount;

  win.document.write(`
    <html>
      <head>
        <title>Receipt ${fee.receiptNo}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
          h2 { margin-bottom: 0; }
          .muted { color: #666; font-size: 0.85rem; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          td { padding: 6px 0; }
          .label { color: #666; }
          .total-row td { border-top: 1px solid #ccc; font-weight: bold; padding-top: 10px; }
          .footer { margin-top: 24px; font-size: 0.8rem; color: #888; text-align: center; }
        </style>
      </head>
      <body>
        <h2>Taekwondo Academy</h2>
        <div class="muted">Official Fee Receipt</div>

        <table>
          <tr><td class="label">Receipt No.</td><td>${fee.receiptNo}</td></tr>
          <tr><td class="label">Student</td><td>${fee.student?.fullName || ""}</td></tr>
          <tr><td class="label">Admission No.</td><td>${fee.student?.admissionNo || ""}</td></tr>
          <tr><td class="label">Fee Type</td><td>${fee.feeType}</td></tr>
          <tr><td class="label">Billing Month</td><td>${fee.month}</td></tr>
          <tr><td class="label">Paid On</td><td>${new Date(fee.paidOn).toLocaleDateString()}</td></tr>
          <tr><td class="label">Total Amount</td><td>Rs. ${fee.totalAmount}</td></tr>
          <tr><td class="label">Discount</td><td>Rs. ${fee.discount}</td></tr>
          <tr><td class="label">Amount Paid</td><td>Rs. ${fee.amount}</td></tr>
          <tr class="total-row"><td>Remaining Balance</td><td>Rs. ${due > 0 ? due : 0}</td></tr>
        </table>

        <div class="footer">This is a computer-generated receipt.</div>
      </body>
    </html>
  `);

  win.document.close();
  win.focus();
  win.print();
}
async function viewReceiptPdf(fee) {
  try {
    const res = await api.get(`/fees/${fee._id}/receipt-pdf`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(
      new Blob([res.data], { type: "application/pdf" })
    );
    window.open(url, "_blank");
  } catch (err) {
    alert("Could not open receipt. Please try again.");
  }
}
async function downloadReceiptPdf(fee) {
  try {
    const res = await api.get(`/fees/${fee._id}/receipt-pdf`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${fee.receiptNo}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    alert("Could not download receipt. Please try again.");
  }
}

function Fees() {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    thisMonth: 0,
    todayRevenue: 0,
    pendingCount: 0,
    pendingAmount: 0,
  });

  const [balance, setBalance] = useState(null);

  const [form, setForm] = useState({
    student: "",
    feeType: "Monthly",
    totalAmount: "",
    discount: "0",
    amount: "",
    month: currentMonth(),
    remarks: "",
  });

  const loadAll = async () => {
    const [studentsRes, feesRes, summaryRes] = await Promise.all([
      api.get("/students"),
      api.get("/fees"),
      api.get("/fees/summary"),
    ]);

    setStudents(studentsRes.data.students);
    setFees(feesRes.data.fees);
    setSummary(summaryRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

const handleChange = async (e) => {
  const { name, value } = e.target;
  const updatedForm = { ...form, [name]: value };
  setForm(updatedForm);

  if (name === "student" && value) {
    try {
      const res = await api.get(`/fees/balance/${value}`);
      setBalance(res.data);
    } catch (error) {
      console.error("Error fetching balance:", error);
      setBalance(null);
    }
  } else if (name === "student") {
    setBalance(null);
  }

  // Auto-fill Total Amount from the belt-based fee structure
  // whenever the student or fee type changes.
  if ((name === "student" || name === "feeType") && updatedForm.student && updatedForm.feeType) {
    try {
      const res = await api.get("/fees/suggested-amount", {
        params: { studentId: updatedForm.student, feeType: updatedForm.feeType },
      });

      setForm((prev) => ({ ...prev, totalAmount: res.data.amount }));
    } catch (error) {
      console.error("Error fetching suggested amount:", error);
    }
  }
};

  const saveFee = async () => {
    if (!form.student || !form.totalAmount || !form.amount) {
      alert("Please fill in: Student, Total Amount, and Amount Paid");
      return;
    }

    try {
      const res = await api.post("/fees", form);
      
      if (res.data.success) {
        alert("Payment recorded successfully!");
        setForm({
          student: "",
          feeType: "Monthly",
          totalAmount: "",
          discount: "0",
          amount: "",
          month: currentMonth(),
          remarks: "",
        });
        setBalance(null);
        loadAll();
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to record payment";
      alert("Error: " + errorMsg);
      console.error("Fee creation error:", error);
    }
  };

  // Live preview only — the real calculation happens on the
  // backend (Fee model pre-save hook) and is never trusted from here.
  const totalAmountNum = Number(form.totalAmount) || 0;
  const discountNum = Number(form.discount) || 0;
  const amountNum = Number(form.amount) || 0;
  const previewDue = Math.max(totalAmountNum - discountNum - amountNum, 0);

  return (
    <Layout>
      <h2 className="mb-4">Fees</h2>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card p-3 bg-white shadow-sm">
            <small className="text-muted">Total Revenue</small>
            <h4 className="mb-0">Rs. {summary.total}</h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-3 bg-white shadow-sm">
            <small className="text-muted">This Month ({currentMonth()})</small>
            <h4 className="mb-0">Rs. {summary.thisMonth}</h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-3 bg-white shadow-sm">
            <small className="text-muted">Today's Revenue</small>
            <h4 className="mb-0">Rs. {summary.todayRevenue}</h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-3 bg-white shadow-sm">
            <small className="text-muted">Pending Fees</small>
            <h4 className="mb-0 text-danger">
              {summary.pendingCount} student(s) / Rs. {summary.pendingAmount}
            </h4>
          </div>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">Record a Payment</h5>

        <div className="row g-2">
          <div className="col-md-3">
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
                  {s.fullName} {s.admissionNo ? `(${s.admissionNo})` : ""}
                </option>
              ))}
            </select>

            {balance && (
              <div className="small text-muted mt-1">
                Prior outstanding balance: Rs. {balance.totalDue}
              </div>
            )}
          </div>

          <div className="col-md-2">
            <label className="form-label">Fee Type</label>
            <select
              className="form-control"
              name="feeType"
              value={form.feeType}
              onChange={handleChange}
            >
              {FEE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label">Billing Month</label>
            <input
              type="month"
              className="form-control"
              name="month"
              value={form.month}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label">Total Amount</label>
            <input
              type="number"
              className="form-control"
              placeholder="Total billed"
              name="totalAmount"
              value={form.totalAmount}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-1">
            <label className="form-label">Discount</label>
            <input
              type="number"
              className="form-control"
              name="discount"
              value={form.discount}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label">Amount Paid</label>
            <input
              type="number"
              className="form-control"
              placeholder="Paid now"
              name="amount"
              value={form.amount}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-8">
            <label className="form-label">Remarks (optional)</label>
            <input
              className="form-control"
              name="remarks"
              value={form.remarks}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-4 d-flex align-items-end">
            <div className="w-100">
              <div className="small text-muted mb-1">
                Remaining balance after this payment:{" "}
                <strong className={previewDue > 0 ? "text-danger" : "text-success"}>
                  Rs. {previewDue}
                </strong>
              </div>
              <button className="btn btn-primary w-100" onClick={saveFee}>
                Record Payment
              </button>
            </div>
          </div>
        </div>
      </div>

     <div className="table-responsive">
  <table className="table table-bordered bg-white">
    <thead>
      <tr>
        <th>Receipt No.</th>
        <th>Student</th>
        <th>Type</th>
        <th>Month</th>
        <th>Total</th>
        <th>Discount</th>
        <th>Paid</th>
        <th>Due</th>
        <th>Status</th>
        <th>Paid On</th>
        <th style={{ width: "90px" }}>Receipt</th>
      </tr>
    </thead>

    <tbody>
      {fees.map((fee) => (
        <tr key={fee._id}>
          <td>{fee.receiptNo}</td>
          <td>{fee.student?.fullName}</td>
          <td>{fee.feeType}</td>
          <td>{fee.month}</td>
          <td>Rs. {fee.totalAmount}</td>
          <td>Rs. {fee.discount}</td>
          <td>Rs. {fee.amount}</td>
          <td>Rs. {fee.dueAmount}</td>
          <td>
            <span className={`badge ${statusBadgeClass(fee.status)}`}>
              {fee.status}
            </span>
          </td>
          <td>{new Date(fee.paidOn).toLocaleDateString()}</td>
          <td>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => viewReceiptPdf(fee)}
            >
              View
            </button>
            <button
              className="btn btn-sm btn-outline-primary ms-1"
              onClick={() => downloadReceiptPdf(fee)}
            >
              Download PDF
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </Layout>
  );
}

export default Fees;