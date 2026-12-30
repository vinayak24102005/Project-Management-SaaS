import { useEffect, useState } from "react";
import * as service from "../api/WorkspaceApi";
import WorkspaceForm from "../components/WorkspaceForm";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { Loading, ErrorMessage, Empty, Badge } from "../components/Status";
import { Link } from "react-router-dom";

function Workspaces() {
    const [items, setItems] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [creating, setCreating] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const showError = (err) =>
        setError(err.response?.data?.message || "Something went wrong");

    useEffect(() => {
        service.getWorkspaces()
            .then((res) => setItems(res.data))
            .catch(showError)
            .finally(() => setLoading(false));
    }, []);

    const handleCreate = async (data) => {
        setError("");
        try {
            const res = await service.createWorkspace(data);
            const { workspace, membership } = res.data;
            setItems((prev) => [...prev, { ...workspace, role: membership.role }]);
            setCreating(false);
            return true;
        } catch (err) {
            showError(err);
        }
    };

    const handleUpdate = async (id, data) => {
        setError("");
        try {
            const res = await service.updateWorkspace(id, data);
            setItems((prev) => prev.map((w) => (w._id === id ? { ...w, ...res.data } : w)));
            setEditingId(null);
            return true;
        } catch (err) {
            showError(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this workspace?")) return;
        setError("");
        try {
            await service.deleteWorkspace(id);
            setItems((prev) => prev.filter((w) => w._id !== id));
        } catch (err) {
            showError(err);
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="space-y-6">
            <PageHeader title="Workspaces" description="Each workspace has its own members and projects.">
                {!creating && <Button onClick={() => setCreating(true)}>New workspace</Button>}
            </PageHeader>
            <ErrorMessage message={error} />
            {creating && <WorkspaceForm onSubmit={handleCreate} onCancel={() => setCreating(false)} />}
            {items.length === 0 && !creating && (
                <Empty title="No workspaces yet">Create one to start adding projects and people.</Empty>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
                {items.map((w) =>
                    editingId === w._id ? (
                        <WorkspaceForm key={w._id} initial={w}
                            onSubmit={(data) => handleUpdate(w._id, data)}
                            onCancel={() => setEditingId(null)} />
                    ) : (
                        <article key={w._id} className="flex flex-col rounded-xl border border-line bg-white p-5">
                            <div className="flex items-start gap-3">
                                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-ink font-display text-lg font-bold uppercase text-white">
                                    {w.name[0]}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-lg font-bold break-words">{w.name}</h2>
                                    <Badge className="bg-indigo-100 text-indigo-800">{w.role}</Badge>
                                </div>
                            </div>
                            <p className="mt-3 flex-1 text-sm text-muted">{w.description}</p>
                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                                <Link to={`/workspaces/${w._id}/dashboard`}
                                    className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                                    Open
                                </Link>
                                <Link to={`/workspaces/${w._id}/projects`} className="px-2 text-sm font-semibold text-brand">Projects</Link>
                                <Link to={`/workspaces/${w._id}/members`} className="px-2 text-sm font-semibold text-brand">Members</Link>
                                <span className="flex-1" />
                                {["owner", "admin"].includes(w.role) && (
                                    <Button variant="secondary" onClick={() => setEditingId(w._id)}>Edit</Button>
                                )}
                                {w.role === "owner" && (
                                    <Button variant="danger" onClick={() => handleDelete(w._id)}>Delete</Button>
                                )}
                            </div>
                        </article>
                    )
                )}
            </div>
        </div>
    );
}

export default Workspaces;
