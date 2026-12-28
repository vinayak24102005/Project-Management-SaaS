import { Routes, Route } from "react-router-dom";
import Button from "./components/Button";
import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Layout from "./components/Layout";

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
          <Route path="/" element={<h1 className="text-2xl font-bold">Workspaces</h1>} />
          <Route path="/notifications" element={<h1 className="text-2xl font-bold">Notifications</h1>} />
          <Route path="/profile" element={<h1 className="text-2xl font-bold">Profile</h1>} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;