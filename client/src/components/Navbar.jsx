import React, { useEffect, useRef, useState } from "react";
import { FaBell, FaUserCircle, FaSignOutAlt, FaBars } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function typeBadgeClass(type) {
  if (type === "Fee") return "bg-warning text-dark";
  if (type === "Exam") return "bg-info text-dark";
  if (type === "Attendance") return "bg-danger";
  if (type === "Birthday") return "bg-primary";
  return "bg-secondary";
}

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);

  const loadNotifications = async () => {
    try {
      const res = await api.get("/notifications/me");
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      // silently ignore — bell just shows 0
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    loadNotifications();
  };

  const markAllRead = async () => {
    await api.put("/notifications/read-all");
    loadNotifications();
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav
        className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-2 px-md-4"
        style={{ minHeight: "70px" }}
      >
        <div className="container-fluid flex-nowrap">
          <div className="d-flex align-items-center" style={{ minWidth: 0 }}>
            <button
              className="btn btn-outline-secondary d-lg-none me-2"
              onClick={onMenuClick}
              aria-label="Open menu"
            >
              <FaBars />
            </button>

            <h4
              className="fw-bold text-primary m-0 text-truncate"
              style={{ fontSize: "clamp(1rem, 2.5vw, 1.5rem)" }}
            >
              🥋 <span className="d-none d-sm-inline">Taekwondo ERP</span>
              <span className="d-inline d-sm-none">TKD ERP</span>
            </h4>
          </div>

          <div className="d-flex align-items-center ms-auto">
            <div className="position-relative me-2 me-md-3" ref={dropdownRef}>
              <button
                className="btn position-relative"
                onClick={() => setOpen((o) => !o)}
              >
                <FaBell size={20} />
                {unreadCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {unreadCount}
                  </span>
                )}
              </button>

              {open && (
                <div
                  className="card shadow position-absolute end-0 mt-2 notif-dropdown"
                  style={{
                    maxHeight: "420px",
                    overflowY: "auto",
                    zIndex: 1050,
                  }}
                >
                  <div className="card-header d-flex justify-content-between align-items-center">
                    <strong>Notifications</strong>
                    {unreadCount > 0 && (
                      <button
                        className="btn btn-sm btn-link p-0"
                        onClick={markAllRead}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="list-group list-group-flush">
                    {notifications.length === 0 ? (
                      <div className="p-3 text-muted small">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`list-group-item ${!n.isRead ? "bg-light" : ""}`}
                          style={{ cursor: n.isRead ? "default" : "pointer" }}
                          onClick={() => !n.isRead && markRead(n._id)}
                        >
                          <div className="d-flex justify-content-between align-items-start">
                            <strong className="small">{n.title}</strong>
                            <span className={`badge ${typeBadgeClass(n.type)}`}>
                              {n.type}
                            </span>
                          </div>
                          <div className="small text-muted">{n.message}</div>
                          <div className="small text-muted mt-1">
                            {new Date(n.createdAt).toLocaleString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <FaUserCircle size={32} className="text-primary me-1 me-md-2" />

            <div className="me-2 me-md-3 d-none d-md-block" style={{ maxWidth: "140px" }}>
              <h6 className="m-0 text-truncate">{user?.fullName || "User"}</h6>
              <small className="text-muted text-capitalize">
                {user?.role || "..."}
              </small>
            </div>

            <button
              className="btn btn-outline-danger btn-sm"
              onClick={handleLogout}
              title="Logout"
            >
              <FaSignOutAlt className="d-inline d-sm-none" />
              <span className="d-none d-sm-inline">
                <FaSignOutAlt className="me-1" />
                Logout
              </span>
            </button>
          </div>
        </div>
      </nav>

      <style>{`
        .notif-dropdown {
          width: 360px;
        }
        @media (max-width: 575.98px) {
          .notif-dropdown {
            position: fixed !important;
            top: 70px !important;
            left: 8px !important;
            right: 8px !important;
            width: auto !important;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;