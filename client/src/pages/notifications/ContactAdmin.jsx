import { useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

function ContactAdmin() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (!title || !message) {
      alert("Please fill in a subject and message.");
      return;
    }

    setSending(true);

    try {
      // recipientType/recipientRole are forced to Admin server-side
      // regardless of what's sent here — this call cannot broadcast.
      await api.post("/notifications", { title, message });
      setTitle("");
      setMessage("");
      setSent(true);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Layout>
      <div className="container-fluid">
        <h2 className="mb-4">Contact Admin</h2>

        <div className="card shadow-sm" style={{ maxWidth: 600 }}>
          <div className="card-body">
            <p className="text-muted">
              Send a message directly to the academy admins. This goes only
              to admins — not to other students or parents.
            </p>

            {sent && (
              <div className="alert alert-success">
                Message sent. An admin will get back to you.
              </div>
            )}

            <input
              className="form-control mb-3"
              placeholder="Subject"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              rows="5"
              className="form-control mb-3"
              placeholder="Write your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button
              className="btn btn-primary"
              onClick={send}
              disabled={sending}
            >
              {sending ? "Sending..." : "Send Message"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default ContactAdmin;