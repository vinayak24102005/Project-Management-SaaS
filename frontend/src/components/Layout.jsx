import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 md:flex">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex-1">
        <Navbar onMenuClick={() => setOpen(!open)} />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;