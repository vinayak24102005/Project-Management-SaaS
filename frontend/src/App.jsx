import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Layout from "./components/Layout";
import Workspaces from "./pages/Workspaces";
import Members from "./pages/Members";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Dashboard from "./pages/Dashboard";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (
    <Routes>
      <Route element={<ProtectedRoute guestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Workspaces />} />
          <Route path="/workspaces/:workspaceId/members" element={<Members />} />
          <Route path="/workspaces/:workspaceId/projects" element={<Projects />} />
          <Route path="/workspaces/:workspaceId/projects/:projectId" element={<ProjectDetails />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/workspaces/:workspaceId/dashboard" element={<Dashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;