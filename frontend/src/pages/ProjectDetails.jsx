import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as service from "../api/projects";
import { getWorkspace } from "../api/WorkspaceApi";
import ProjectForm from "../components/ProjectForm";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { Loading, ErrorMessage, Badge } from "../components/Status";
import { PROJECT_STATUS } from "../constants";
import TaskBoard from "../components/TaskBoard";

function ProjectDetails() {
    const { workspaceId, projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [role, setRole] = useState("");
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);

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
            setEditing(false);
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

    const canManage = ["owner", "admin"].includes(role);

    return (
        <div className="space-y-6">
            <PageHeader title={project.name} description={project.description}>
                {canManage && !editing && (
                    <>
                        <Button variant="secondary" onClick={() => setEditing(true)}>Edit project</Button>
                        <Button variant="danger" onClick={handleArchive}>Archive</Button>
                    </>
                )}
            </PageHeader>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-white p-4 text-sm">
                <Badge className={PROJECT_STATUS[project.status]}>{project.status}</Badge>
                <div className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-line">
                    <div className="h-full bg-done" style={{ width: `${project.progress || 0}%` }} />
                </div>
                <span><b>{project.progress}%</b> done of {project.totalTasks} tasks</span>
            </div>

            <ErrorMessage message={error} />
            {editing && <ProjectForm initial={project} onSubmit={handleUpdate} onCancel={() => setEditing(false)} />}
            <TaskBoard role={role}
                onChange={() =>
                    service.getProject(workspaceId, projectId).then((res) => setProject(res.data))
                } />
        </div>
    );
}

export default ProjectDetails;
