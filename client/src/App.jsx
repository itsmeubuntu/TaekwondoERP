
import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/dashboard/Dashboard";
import Students from "./pages/students/Students";
import Attendance from "./pages/attendance/Attendance";
import Fees from "./pages/fees/Fees";
import BeltExams from "./pages/exams/BeltExams";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ChangePassword from "./pages/auth/ChangePassword";
import Settings from "./pages/settings/Settings";
import FeeStructureSettings from "./pages/fees/FeeStructureSettings";
import MonthlyFeeReport from "./pages/reports/MonthlyFeeReport";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Password change route */}
      <Route
        path="/change-password"
        element={
          <ProtectedRoute allowPasswordChange>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/students"
        element={
          <ProtectedRoute>
            <Students />
          </ProtectedRoute>
        }
      />

      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <Attendance />
          </ProtectedRoute>
        }
      />

      <Route
        path="/fees"
        element={
          <ProtectedRoute>
            <Fees />
          </ProtectedRoute>
        }
      />

      <Route
        path="/belt-exams"
        element={
          <ProtectedRoute>
            <BeltExams />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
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

      <Route
        path="/reports/monthly-fees"
        element={
          <ProtectedRoute>
            <MonthlyFeeReport />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;