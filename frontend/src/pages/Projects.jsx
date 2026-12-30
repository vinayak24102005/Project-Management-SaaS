import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as service from "../api/projects";
import { getWorkspace } from "../api/WorkspaceApi";
import ProjectForm from "../components/ProjectForm";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { Loading, ErrorMessage, Empty, Badge } from "../components/Status";
import { PROJECT_STATUS, formatDate } from "../constants";

function Projects() {
  const { workspaceId } = useParams();
  const [projects, setProjects] = useState([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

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
      setCreating(false);
      return true;
    } catch (err) {
      showError(err);
    }
  };

  if (loading) return <Loading />;

  const canCreate = ["owner", "admin"].includes(role);

  return (
    <div className="space-y-6">
      <PageHeader title="Projects">
        {canCreate && !creating && <Button onClick={() => setCreating(true)}>New project</Button>}
      </PageHeader>
      <ErrorMessage message={error} />
      {creating && <ProjectForm onSubmit={handleCreate} onCancel={() => setCreating(false)} />}
      {projects.length === 0 && !creating && (
        <Empty title="No projects yet">
          {canCreate ? "Create a project to start adding tasks." : "An owner or admin can create one."}
        </Empty>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link key={p._id} to={p._id} className="flex flex-col rounded-xl border border-line bg-white p-5 hover:border-brand">
            <h2 className="text-lg font-bold break-words">{p.name}</h2>
            <p className="mt-1 flex-1 text-sm text-muted">{p.description}</p>
            <div className="mt-4 flex items-center justify-between text-xs text-muted">
              <Badge className={PROJECT_STATUS[p.status]}>{p.status}</Badge>
              {p.dueDate && <span>Due {formatDate(p.dueDate)}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Projects;
