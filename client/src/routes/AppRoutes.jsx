import { Routes, Route } from "react-router-dom";

import Dashboard from "../pages/dashboard/Dashboard";
import Home from "../pages/dashboard/Home";

import Students from "../pages/students/Students";
import StudentRegistration from "../pages/students/StudentRegistration";
import StudentProfile from "../pages/students/StudentProfile";
import StudentEdit from "../pages/students/StudentEdit";

import Attendance from "../pages/attendance/Attendance";
import MonthlyReport from "../pages/attendance/MonthlyReport";

import Fees from "../pages/fees/Fees";
import FeeStructureSettings from "../pages/fees/FeeStructureSettings";

import BeltExams from "../pages/exams/BeltExams";

import Login from "../pages/auth/Login";


import Settings from "../pages/settings/Settings";
import Portal from "../pages/portal/Portal";
import NoticeBoard from "../pages/notices/NoticeBoard";

import StudentSelfRegister from "../pages/registration/StudentSelfRegister";
import PendingRegistrations from "../pages/registration/PendingRegistrations";
import RegistrationDetail from "../pages/registration/RegistrationDetail";
import PushNotification from "../pages/notifications/PushNotification";
import ContactAdmin from "../pages/notifications/ContactAdmin";
import MonthlyFeeReport from "../pages/reports/MonthlyFeeReport";
import UserManagement from "../pages/settings/UserManagement";
import StaffApply from "../pages/auth/StaffApply";
import PendingStaffRegistrations from "../pages/staff/PendingStaffRegistrations";

import ProtectedRoute from "../components/ProtectedRoute";
import ChangePassword from "../pages/auth/ChangePassword";

function App() {
  return (
    <Routes>

      {/* Public Routes */}

      <Route path="/login" element={<Login />} />
      {/* Password Change */}
<Route
  path="/change-password"
  element={
    <ProtectedRoute allowPasswordChange>
      <ChangePassword />
    </ProtectedRoute>
  }
/>
      
      <Route path="/apply" element={<StudentSelfRegister />} />

      {/* Dashboard */}

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      {/* Students */}

      <Route
        path="/students"
        element={
          <ProtectedRoute>
            <Students />
          </ProtectedRoute>
        }
      />

      <Route
        path="/students/register"
        element={
          <ProtectedRoute>
            <StudentRegistration />
          </ProtectedRoute>
        }
      />

      <Route
        path="/students/:id"
        element={
          <ProtectedRoute>
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/students/edit/:id"
        element={
          <ProtectedRoute>
            <StudentEdit />
          </ProtectedRoute>
        }
      />

      {/* Registrations (self-applied, pending admin review) */}

      <Route
        path="/registrations/pending"
        element={
          <ProtectedRoute>
            <PendingRegistrations />
          </ProtectedRoute>
        }
      />

      <Route
        path="/registrations/:id"
        element={
          <ProtectedRoute>
            <RegistrationDetail />
          </ProtectedRoute>
        }
      />

      {/* Attendance */}

      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <Attendance />
          </ProtectedRoute>
        }
      />

      <Route
        path="/attendance/report"
        element={
          <ProtectedRoute>
            <MonthlyReport />
          </ProtectedRoute>
        }
      />

      {/* Fees */}

      <Route
        path="/fees"
        element={
          <ProtectedRoute>
            <Fees />
          </ProtectedRoute>
        }
      />

      <Route
        path="/fees/structure"
        element={
          <ProtectedRoute>
            <FeeStructureSettings />
          </ProtectedRoute>
        }
      />

      {/* Belt Exams */}

      <Route
        path="/belt-exams"
        element={
          <ProtectedRoute>
            <BeltExams />
          </ProtectedRoute>
        }
      />

      {/* Notices */}

      <Route
        path="/notices"
        element={
          <ProtectedRoute>
            <NoticeBoard />
          </ProtectedRoute>
        }
      />

      {/* Settings */}

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/users"
        element={
          <ProtectedRoute requiredRole="super_admin">
            <UserManagement />
          </ProtectedRoute>
        }
      />

      {/* Portal */}

      <Route
        path="/portal"
        element={
          <ProtectedRoute>
            <Portal />
          </ProtectedRoute>
        }
      />
{/* Push Notifications */}

<Route
  path="/notifications/push"
  element={
    <ProtectedRoute>
      <PushNotification />
    </ProtectedRoute>
  }
/>
<Route
  path="/contact-admin"
  element={
    <ProtectedRoute>
      <ContactAdmin />
    </ProtectedRoute>
  }
/>
   <Route
  path="/reports/monthly-fees"
  element={
    <ProtectedRoute>
      <MonthlyFeeReport />
    </ProtectedRoute>
  }
/>
<Route path="/staff/apply" element={<StaffApply />} />

<Route
  path="/staff/pending"
  element={
    <ProtectedRoute>
      <PendingStaffRegistrations />
    </ProtectedRoute>
  }
/>
    </Routes>
    
  );
}


export default App;