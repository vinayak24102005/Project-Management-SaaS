import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as service from "../api/tasks";
import { getMembers } from "../api/WorkspaceApi";
import { useAuth } from "../context/AuthContext";
import TaskForm from "./TaskForm";
import Button from "./Button";
import { ErrorMessage } from "./Status";
import Comments from "./Comments";

const STATUSES = ["todo", "in-progress", "in-review", "done"];

function TaskBoard({ role, onChange }) {
    const { workspaceId, projectId } = useParams();
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");

    const [openId, setOpenId] = useState(null);

    const isAdmin = ["owner", "admin"].includes(role);
    const showError = (err) =>
        setError(err.response?.data?.message || "Something went wrong");

    const loadTasks = () =>
        service.getTasks(projectId).then((res) => setTasks(res.data.tasks));

    useEffect(() => {
        loadTasks().catch(showError);
        getMembers(workspaceId)
            .then((res) => setMembers(res.data.members))
            .catch(showError);
    }, [workspaceId, projectId]);

    const run = async (action) => {
        setError("");
        try {
            await action();
            await loadTasks();
            onChange();
            return true;
        } catch (err) {
            showError(err);
        }
    };

    const handleSave = async (task, { assignee, ...data }) => {
        const ok = await run(async () => {
            await service.updateTask(projectId, task._id, data);
            const canAssign = isAdmin || task.createdBy === user._id;
            if (canAssign && assignee !== (task.assignee?._id || "")) {
                await service.setAssignee(projectId, task._id, assignee || null);
            }
        });
        if (ok) setEditingId(null);
    };

    return (
        <div className="space-y-4">
            <ErrorMessage message={error} />
            <TaskForm members={members} canAssign
                onSubmit={(data) => run(() => service.createTask(projectId, data))} />

            <div className="grid gap-4 lg:grid-cols-4">
                {STATUSES.map((status) => (
                    <div key={status} className="space-y-2">
                        <h3 className="font-bold capitalize">{status}</h3>
                        {tasks.filter((t) => t.status === status).map((t) => {
                            const isCreator = t.createdBy === user._id;
                            const canManage = isAdmin || isCreator;
                            const canEdit = canManage || t.assignee?._id === user._id;

                            if (editingId === t._id) {
                                return (
                                    <TaskForm key={t._id} initial={t} members={members} canAssign={canManage}
                                        onSubmit={(data) => handleSave(t, data)}
                                        onCancel={() => setEditingId(null)} />
                                );
                            }

                            return (
                                <div key={t._id} className="space-y-2 rounded-lg bg-white p-3 shadow">
                                    <p className="font-medium">{t.title}</p>
                                    <p className="text-sm text-gray-500">
                                        {t.priority} · {t.assignee?.name || "Unassigned"}
                                    </p>
                                    {canEdit && (
                                        <>
                                            <select value={t.status}
                                                onChange={(e) => run(() => service.setStatus(projectId, t._id, e.target.value))}
                                                className="w-full rounded border border-gray-300 p-1">
                                                {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                            </select>
                                            <Button onClick={() => setEditingId(t._id)}>Edit</Button>
                                        </>
                                    )}
                                    {canManage && (
                                        <Button className="ml-2"
                                            onClick={() => window.confirm("Delete task?") &&
                                                run(() => service.deleteTask(projectId, t._id))}>
                                            Delete
                                        </Button>
                                    )}
                                    <button className="block text-sm text-blue-600"
                                        onClick={() => setOpenId(openId === t._id ? null : t._id)}>
                                        {openId === t._id ? "Hide comments" : "Comments"}
                                    </button>
                                    {openId === t._id && <Comments taskId={t._id} isAdmin={isAdmin} />}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default TaskBoard;