import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function NoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    content: "",
    audience: "All",
  });

  // Get logged in user from AuthContext
  const { user } = useAuth();

 const canManage =
  user?.role === "super_admin" ||
  user?.role === "admin" ||
  user?.role === "instructor";

  const loadNotices = async () => {
    try {
      const res = await api.get("/notices");
      setNotices(res.data.notices);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const createNotice = async () => {
    if (!form.title || !form.content) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      await api.post("/notices", form);

      setForm({
        title: "",
        content: "",
        audience: "All",
      });

      loadNotices();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create notice");
    }
  };

  const deleteNotice = async (id) => {
    if (!window.confirm("Delete this notice?")) return;

    try {
      await api.delete(`/notices/${id}`);
      loadNotices();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete notice.");
    }
  };

  return (
    <Layout>
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Notice Board</h2>
        </div>

        {canManage && (
          <div className="card shadow-sm mb-4">
            <div className="card-header">
              <strong>Create Notice</strong>
            </div>

            <div className="card-body">
              <input
                className="form-control mb-3"
                placeholder="Notice Title"
                name="title"
                value={form.title}
                onChange={handleChange}
              />

              <textarea
                rows="4"
                className="form-control mb-3"
                placeholder="Write Notice..."
                name="content"
                value={form.content}
                onChange={handleChange}
              />

              <select
                className="form-select mb-3"
                name="audience"
                value={form.audience}
                onChange={handleChange}
              >
                <option value="All">All</option>
                <option value="Student">Students</option>
                <option value="Parent">Parents</option>
                <option value="Instructor">Instructors</option>
              </select>

              <button
                className="btn btn-primary"
                onClick={createNotice}
              >
                Publish Notice
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <h5>Loading...</h5>
        ) : notices.length === 0 ? (
          <div className="alert alert-info">
            No notices available.
          </div>
        ) : (
          notices.map((notice) => (
            <div
              key={notice._id}
              className="card shadow-sm mb-3"
            >
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h4>{notice.title}</h4>

                    <span className="badge bg-primary me-2">
                      {notice.audience}
                    </span>

                    <small className="text-muted">
                      Posted by{" "}
                      {notice.postedBy?.fullName || "Admin"}
                    </small>

                    <br />

                    <small className="text-muted">
                      {new Date(notice.createdAt).toLocaleString()}
                    </small>
                  </div>

                  {canManage && (
                    <button
                      className="btn btn-danger"
                      onClick={() => deleteNotice(notice._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>

                <hr />

                <p>{notice.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}

export default NoticeBoard;