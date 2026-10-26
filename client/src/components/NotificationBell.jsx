import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import api from "../services/api";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [show, setShow] = useState(false);

  const loadNotifications = async () => {
    try {
      const res = await api.get("/notifications/me");
      setNotifications(res.data.notifications || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unread = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, isRead: true } : n
        )
      );
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        className="btn position-relative"
        onClick={() => setShow(!show)}
      >
        <FaBell size={22} />

        {unread > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unread}
          </span>
        )}
      </button>

      {show && (
        <div
          className="card shadow"
          style={{
            position: "absolute",
            right: 0,
            top: 45,
            width: 350,
            zIndex: 9999,
            maxHeight: 400,
            overflowY: "auto",
          }}
        >
          <div className="card-header fw-bold">
            Notifications
          </div>

          {notifications.length === 0 ? (
            <div className="p-3 text-center">
              No notifications
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                className={`p-3 border-bottom ${
                  !n.isRead ? "bg-light" : ""
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => markRead(n._id)}
              >
                <strong>{n.title}</strong>

                <div>{n.message}</div>

                <small className="text-muted d-block">
                  From: {n.createdBy?.fullName || "Unknown"}
                  {n.createdBy?.role ? ` (${n.createdBy.role})` : ""}
                </small>

                <small className="text-muted">
                  {new Date(n.createdAt).toLocaleString()}
                </small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;