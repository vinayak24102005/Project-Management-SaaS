import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as service from "../api/projects";
import { getWorkspace } from "../api/WorkspaceApi";
import ProjectForm from "../components/ProjectForm";
import Button from "../components/Button";
import { Loading, ErrorMessage } from "../components/Status";
import TaskBoard from "../components/TaskBoard";

function ProjectDetails() {
    const { workspaceId, projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [role, setRole] = useState("");
    const [error, setError] = useState("");

    const showError = (err) =>
        setError(err.response?.data?.message || "Something went wrong");

    useEffect(() => {
        Promise.all([service.getProject(workspaceId, projectId), getWorkspace(workspaceId)])
            .then(([p, w]) => {
                setProject(p.data);
                setRole(w.data.role);
            })
            .catch(showError);
    }, [workspaceId, projectId]);

    const handleUpdate = async (data) => {
        setError("");
        try {
            const res = await service.updateProject(workspaceId, projectId, data);
            setProject((prev) => ({ ...prev, ...res.data }));
            return true;
        } catch (err) {
            showError(err);
        }
    };

    const handleArchive = async () => {
        if (!window.confirm("Archive this project?")) return;
        try {
            await service.archiveProject(workspaceId, projectId);
            navigate(`/workspaces/${workspaceId}/projects`);
        } catch (err) {
            showError(err);
        }
    };

    if (error && !project) return <ErrorMessage message={error} />;
    if (!project) return <Loading />;

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <p>{project.description}</p>
            <p>{project.status} · {project.progress}% done · {project.totalTasks} tasks</p>
            <ErrorMessage message={error} />
            {["owner", "admin"].includes(role) && (
                <>
                    <ProjectForm initial={project} onSubmit={handleUpdate} />
                    <Button onClick={handleArchive}>Archive</Button>
                </>
            )}
            <TaskBoard role={role}
                onChange={() =>
                    service.getProject(workspaceId, projectId).then((res) => setProject(res.data))
                } />
        </div>
    );
}

export default ProjectDetails;