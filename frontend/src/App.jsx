import { Routes, Route } from "react-router-dom";
import Button from "./components/Button";
import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Layout from "./components/Layout";
import Workspaces from "./pages/Workspaces";
import Members from "./pages/Members";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";

import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";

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
          <Route path="/notifications" element={<h1 className="text-2xl font-bold">Notifications</h1>} />
          <Route path="/profile" element={<h1 className="text-2xl font-bold">Profile</h1>} />
          <Route path="/workspaces/:workspaceId/dashboard" element={<Dashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;