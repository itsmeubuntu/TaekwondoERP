import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="d-flex" style={{ overflowX: "hidden" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-grow-1 bg-light" style={{ minHeight: "100vh", minWidth: 0 }}>
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <div className="container-fluid mt-4 pb-4">{children}</div>
      </div>
    </div>
  );
}

export default Layout;