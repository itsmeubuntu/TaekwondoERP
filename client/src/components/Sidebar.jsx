import React from "react";
import { Link } from "react-router-dom";
import {
  FaHome,
  FaUserGraduate,
  FaUserPlus,
  FaClipboardCheck,
  FaMoneyBillWave,
  FaAward,
  FaCog,
  FaIdCard,
  FaBullhorn,
  FaUserClock,
  FaPaperPlane,
  FaTimes
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  const isPortalUser = user?.role === "student" || user?.role === "parent";

  return (
    <>
      {/* Backdrop — only ever visible below the lg breakpoint, and only when open */}
      {open && (
        <div
          className="d-lg-none"
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 1040,
          }}
        />
      )}

      <div
        className={`bg-dark text-white p-3 sidebar-responsive ${open ? "sidebar-open" : ""}`}
        style={{ width: "260px", minHeight: "100vh" }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4 d-lg-block">
          <h3 className="mb-0">🥋 ERP</h3>
          <button
            className="btn btn-sm btn-outline-light d-lg-none"
            onClick={onClose}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

        {isPortalUser ? (
          <>
            <Link className="d-block text-white text-decoration-none mb-3" to={user?.role === "parent" ? "/parent-portal" : "/portal"} onClick={onClose}>
              <FaIdCard className="me-2" />
              My Portal
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/notices" onClick={onClose}>
              <FaBullhorn className="me-2" />
              Notices
            </Link>

            <Link className="d-block text-white text-decoration-none" to="/settings" onClick={onClose}>
              <FaCog className="me-2" />
              Settings
            </Link>
          </>
        ) : (
          <>
            <Link className="d-block text-white text-decoration-none mb-3" to="/" onClick={onClose}>
              <FaHome className="me-2" />
              Dashboard
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/students" onClick={onClose}>
              <FaUserGraduate className="me-2" />
              Students
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/students/register" onClick={onClose}>
              <FaUserPlus className="me-2" />
              Register Student
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/registrations/pending" onClick={onClose}>
              <FaUserClock className="me-2" />
              Pending Registrations
            </Link>

            {user?.role === "super_admin" && (
              <Link className="d-block text-white text-decoration-none mb-3" to="/staff/pending" onClick={onClose}>
                <FaUserClock className="me-2" />
                Staff Applications
              </Link>
            )}

            <Link className="d-block text-white text-decoration-none mb-3" to="/attendance" onClick={onClose}>
              <FaClipboardCheck className="me-2" />
              Attendance
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/fees" onClick={onClose}>
              <FaMoneyBillWave className="me-2" />
              Fees
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/belt-exams" onClick={onClose}>
              <FaAward className="me-2" />
              Belt Exams
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/notices" onClick={onClose}>
              <FaBullhorn className="me-2" />
              Notice Board
            </Link>

            <Link className="d-block text-white text-decoration-none mb-3" to="/notifications/push" onClick={onClose}>
              <FaPaperPlane className="me-2" />
              Push Notification
            </Link>

            <Link className="d-block text-white text-decoration-none" to="/settings" onClick={onClose}>
              <FaCog className="me-2" />
              Settings
            </Link>
          </>
        )}
      </div>

      <style>{`
        .sidebar-responsive {
          transition: transform 0.25s ease;
        }
        @media (max-width: 991.98px) {
          .sidebar-responsive {
            position: fixed;
            top: 0;
            left: 0;
            height: 100vh;
            z-index: 1050;
            transform: translateX(-100%);
            overflow-y: auto;
          }
          .sidebar-responsive.sidebar-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;