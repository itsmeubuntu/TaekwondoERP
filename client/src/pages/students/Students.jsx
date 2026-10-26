import { useEffect, useState } from "react";
import api from "../../services/api";
import Layout from "../../components/Layout";
import { Link } from "react-router-dom";

function Students() {
  const [students, setStudents] = useState([]);

  const loadStudents = async () => {
    const res = await api.get("/students");
    setStudents(res.data.students);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const removeStudent = async (id) => {
    await api.delete(`/students/${id}`);
    loadStudents();
  };

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Students</h2>

        <Link to="/students/register" className="btn btn-primary">
          + Register Student
        </Link>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered bg-white">
          <thead>
            <tr>
              <th>Name</th>
              <th>Gender</th>
              <th>Belt</th>
              <th>Phone</th>
              <th style={{ width: "100px" }}>Action</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.fullName}</td>
                <td>{student.gender}</td>
                <td>{student.belt}</td>
                <td>{student.phone}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeStudent(student._id)}
                  >
                    Delete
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

export default Students;