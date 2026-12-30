import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as service from "../api/tasks";
import { getMembers } from "../api/WorkspaceApi";
import { useAuth } from "../context/AuthContext";
import TaskForm from "./TaskForm";
import Button from "./Button";
import { ErrorMessage } from "./Status";
import Comments from "./Comments";
import { Badge } from "./Status";
import { fieldClass } from "./Input";
import { STAGES, PRIORITY, formatDate } from "../constants";

function TaskBoard({ role, onChange }) {
    const { workspaceId, projectId } = useParams();
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");

    const [openId, setOpenId] = useState(null);
    const [adding, setAdding] = useState(false);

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

    const handleCreate = async (data) => {
        const ok = await run(() => service.createTask(projectId, data));
        if (ok) setAdding(false);
    };

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Tasks</h2>
                {!adding && <Button onClick={() => setAdding(true)}>New task</Button>}
            </div>
            <ErrorMessage message={error} />
            {adding && (
                <TaskForm members={members} canAssign className="sm:grid-cols-2 lg:grid-cols-3"
                    onSubmit={handleCreate} onCancel={() => setAdding(false)} />
            )}

            <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {STAGES.map((stage) => {
                    const column = tasks.filter((t) => t.status === stage.id);

                    return (
                        <div key={stage.id} className="space-y-3 rounded-xl bg-slate-200/60 p-3">
                            <div className={`h-1.5 rounded-full ${stage.color}`} />
                            <h3 className="flex justify-between font-bold">
                                {stage.label} <span className="text-muted">{column.length}</span>
                            </h3>
                            {column.length === 0 && <p className="py-4 text-center text-sm text-muted">No tasks</p>}
                            {column.map((t) => {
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
                                    <article key={t._id} className="space-y-3 rounded-lg border border-line bg-white p-3">
                                        <div>
                                            <p className="font-semibold break-words">{t.title}</p>
                                            {t.description && <p className="mt-1 text-sm text-muted break-words">{t.description}</p>}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                                            <Badge className={PRIORITY[t.priority]}>{t.priority}</Badge>
                                            {t.dueDate && <span>Due {formatDate(t.dueDate)}</span>}
                                        </div>
                                        <p className="text-sm">{t.assignee?.name || <span className="text-muted">Unassigned</span>}</p>
                                        {canEdit && (
                                            <select value={t.status} aria-label={`Stage of ${t.title}`}
                                                onChange={(e) => run(() => service.setStatus(projectId, t._id, e.target.value))}
                                                className={fieldClass}>
                                                {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                                            </select>
                                        )}
                                        <div className="flex flex-wrap gap-x-4 border-t border-line pt-2 text-sm font-semibold">
                                            <button className="text-brand"
                                                onClick={() => setOpenId(openId === t._id ? null : t._id)}>
                                                {openId === t._id ? "Hide comments" : "Comments"}
                                            </button>
                                            {canEdit && <button onClick={() => setEditingId(t._id)}>Edit</button>}
                                            {canManage && (
                                                <button className="text-red-700"
                                                    onClick={() => window.confirm("Delete task?") &&
                                                        run(() => service.deleteTask(projectId, t._id))}>
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                        {openId === t._id && <Comments taskId={t._id} isAdmin={isAdmin} />}
                                    </article>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default TaskBoard;
