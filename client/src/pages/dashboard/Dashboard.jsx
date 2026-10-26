import React, { useEffect, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import Layout from "../../components/Layout";
import api from "../../services/api";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const Card = ({ title, value, color }) => (
  <div className="col-md-3 mb-4">
    <div className={`card border-0 shadow text-center bg-${color} text-white`}>
      <div className="card-body">
        <h6>{title}</h6>
        <h3 className="mb-0">{value}</h3>
      </div>
    </div>
  </div>
);

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

// Returns the last 6 "YYYY-MM" strings ending with the current month
function lastSixMonths() {
  const months = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toISOString().slice(0, 7));
  }

  return months;
}

const Dashboard = () => {
  const [loading, setLoading] = useState(true);

  const [studentCount, setStudentCount] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);
  const [lateToday, setLateToday] = useState(0);

  const [todayRevenue, setTodayRevenue] = useState(0);
  const [monthRevenue, setMonthRevenue] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [upcomingExams, setUpcomingExams] = useState(0);
  const [certificateCount, setCertificateCount] = useState(0);
  const [revenueTrend, setRevenueTrend] = useState({ labels: [], data: [] });

  useEffect(() => {
    const loadStats = async () => {
      try {
         const [
          studentsRes,
          feesSummaryRes,
          feesRes,
          attendanceRes,
          examsRes,
          certificatesRes,
        ] = await Promise.all([
          api.get("/students"),
          api.get("/fees/summary"),
          api.get("/fees"),
          api.get(`/attendance?date=${todayStr()}`),
          api.get("/belt-exams"),
          api.get("/certificates"),
        ]);
        setStudentCount(studentsRes.data.students.length);

        setTodayRevenue(feesSummaryRes.data.todayRevenue || 0);
        setMonthRevenue(feesSummaryRes.data.thisMonth || 0);
        setPendingCount(feesSummaryRes.data.pendingCount || 0);
        setPendingAmount(feesSummaryRes.data.pendingAmount || 0);

        const present = attendanceRes.data.attendance.filter(
          (a) => a.status === "Present"
        ).length;
        const absent = attendanceRes.data.attendance.filter(
          (a) => a.status === "Absent"
        ).length;
        const late = attendanceRes.data.attendance.filter(
          (a) => a.status === "Late"
        ).length;

        setPresentToday(present);
        setAbsentToday(absent);
        setLateToday(late);

        const today = new Date();
        const upcoming = examsRes.data.exams.filter(
          (e) => e.result === "Pending" && new Date(e.examDate) >= today
        ).length;
        setUpcomingExams(upcoming);
        setCertificateCount(certificatesRes.data.certificates?.length || 0);

        const months = lastSixMonths();
        const totals = months.map((m) =>
          feesRes.data.fees
            .filter((f) => f.month === m)
            .reduce((sum, f) => sum + f.amount, 0)
        );

        setRevenueTrend({ labels: months, data: totals });
      } catch (err) {
        // leave defaults at 0 on failure
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const attendanceChartData = {
    labels: ["Present", "Late", "Absent"],
    datasets: [
      {
        data: [presentToday, lateToday, absentToday],
        backgroundColor: ["#198754", "#ffc107", "#dc3545"],
      },
    ],
  };

  const revenueChartData = {
    labels: revenueTrend.labels,
    datasets: [
      {
        label: "Revenue (Rs.)",
        data: revenueTrend.data,
        backgroundColor: "#0d6efd",
      },
    ],
  };

  return (
    <Layout>
      <h2 className="mb-4">Welcome to Taekwondo ERP</h2>

      <div className="row">
        <Card
          title="Total Students"
          value={loading ? "..." : studentCount}
          color="primary"
        />

        <Card
          title="Present Today"
          value={loading ? "..." : presentToday}
          color="success"
        />

        <Card
          title="Absent Today"
          value={loading ? "..." : absentToday}
          color="danger"
        />
             <Card
  title="Late Today"
  value={loading ? "..." : lateToday}
  color="warning"
/>
        <Card
          title="Today's Revenue"
          value={loading ? "..." : `Rs. ${todayRevenue}`}
          color="info"
        />
      </div>

      <div className="row">
        <Card
          title="Monthly Revenue"
          value={loading ? "..." : `Rs. ${monthRevenue}`}
          color="warning"
        />

        <Card
          title="Pending Fees"
          value={loading ? "..." : `${pendingCount} / Rs. ${pendingAmount}`}
          color="secondary"
        />

        <Card
          title="Upcoming Belt Exams"
          value={loading ? "..." : upcomingExams}
          color="dark"
        />

       <Card
          title="Certificates Generated"
          value={loading ? "..." : certificateCount}
          color="primary"
        />
      </div>

      <div className="row mt-2">
        <div className="col-md-8 mb-4">
          <div className="card shadow h-100">
            <div className="card-header fw-bold">
              Revenue Trend (Last 6 Months)
            </div>
            <div className="card-body">
              {loading ? (
                <p className="text-muted">Loading chart...</p>
              ) : (
                <Bar
                  data={revenueChartData}
                  options={{ responsive: true, plugins: { legend: { display: false } } }}
                />
              )}
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card shadow h-100">
            <div className="card-header fw-bold">Today's Attendance</div>
            <div className="card-body d-flex align-items-center justify-content-center">
              {loading ? (
                <p className="text-muted">Loading chart...</p>
              ) : presentToday + absentToday + lateToday === 0 ? (
                <p className="text-muted mb-0">No attendance marked yet today.</p>
              ) : (
                <Doughnut data={attendanceChartData} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow mt-2">
        <div className="card-header fw-bold">Recent Activity</div>

        <div className="card-body">
          <p className="text-muted mb-0">
            Activity feed will be added once the Notice Board module is built.
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;