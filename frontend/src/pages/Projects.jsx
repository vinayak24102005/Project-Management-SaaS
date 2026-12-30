import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as service from "../api/projects";
import { getWorkspace } from "../api/WorkspaceApi";
import ProjectForm from "../components/ProjectForm";
import { Loading, ErrorMessage } from "../components/Status";

function Projects() {
  const { workspaceId } = useParams();
  const [projects, setProjects] = useState([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const showError = (err) =>
    setError(err.response?.data?.message || "Something went wrong");

  useEffect(() => {
    Promise.all([service.getProjects(workspaceId), getWorkspace(workspaceId)])
      .then(([p, w]) => {
        setProjects(p.data);
        setRole(w.data.role);
      })
      .catch(showError)
      .finally(() => setLoading(false));
  }, [workspaceId]);

  const handleCreate = async (data) => {
    setError("");
    try {
      const res = await service.createProject(workspaceId, data);
      setProjects((prev) => [res.data, ...prev]);
      return true;
    } catch (err) {
      showError(err);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Projects</h1>
      <ErrorMessage message={error} />
      {["owner", "admin"].includes(role) && <ProjectForm onSubmit={handleCreate} />}
      {projects.length === 0 && <p>No projects yet.</p>}
      {projects.map((p) => (
        <Link key={p._id} to={p._id} className="block rounded-lg bg-white p-4 shadow">
          <h2 className="font-bold">{p.name}</h2>
          <p className="text-sm text-gray-500">{p.status}</p>
        </Link>
      ))}
    </div>
  );
}

export default Projects;