import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function FeeStructureSettings() {
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingBelt, setSavingBelt] = useState(null);

  const load = async () => {
    setLoading(true);
    const res = await api.get("/fee-structure");
    setStructures(res.data.structures);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (belt, field, value) => {
    setStructures((prev) =>
      prev.map((s) => (s.belt === belt ? { ...s, [field]: value } : s))
    );
  };

  const save = async (belt) => {
    const row = structures.find((s) => s.belt === belt);
    setSavingBelt(belt);

    try {
      await api.put(`/fee-structure/${belt}`, {
        admissionFee: Number(row.admissionFee) || 0,
        monthlyFee: Number(row.monthlyFee) || 0,
        examFee: Number(row.examFee) || 0,
      });
    } finally {
      setSavingBelt(null);
    }
  };

  return (
    <Layout>
      <h2 className="mb-4">Fee Structure by Belt</h2>

      <p className="text-muted">
        These amounts auto-fill the "Total Amount" field on the Fees page
        whenever a payment is recorded for a student — based on that
        student's current belt. Admin can still override the amount at
        payment time (e.g., for a discount), but nothing here needs to be
        typed manually in the common case.
      </p>

      {loading ? (
        <p>Loading...</p>
      ) : (
       <div className="table-responsive">
  <table className="table table-bordered bg-white">
    <thead>
      <tr>
        <th>Belt</th>
        <th>Admission Fee</th>
        <th>Monthly Fee</th>
        <th>Exam Fee</th>
        <th style={{ width: "100px" }}></th>
      </tr>
    </thead>

    <tbody>
      {structures.map((row) => (
        <tr key={row.belt}>
          <td className="fw-semibold">{row.belt}</td>
          <td>
            <input
              type="number"
              className="form-control"
              value={row.admissionFee}
              onChange={(e) =>
                handleChange(row.belt, "admissionFee", e.target.value)
              }
            />
          </td>
          <td>
            <input
              type="number"
              className="form-control"
              value={row.monthlyFee}
              onChange={(e) =>
                handleChange(row.belt, "monthlyFee", e.target.value)
              }
            />
          </td>
          <td>
            <input
              type="number"
              className="form-control"
              value={row.examFee}
              onChange={(e) =>
                handleChange(row.belt, "examFee", e.target.value)
              }
            />
          </td>
          <td>
            <button
              className="btn btn-sm btn-primary w-100"
              disabled={savingBelt === row.belt}
              onClick={() => save(row.belt)}
            >
              {savingBelt === row.belt ? "Saving..." : "Save"}
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
      )}
    </Layout>
  );
}

export default FeeStructureSettings;