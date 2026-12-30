import { useEffect, useState } from "react";
import * as service from "../api/WorkspaceApi";
import WorkspaceForm from "../components/WorkspaceForm";
import Button from "../components/Button";
import { Loading, ErrorMessage } from "../components/Status";
import { Link } from "react-router-dom";

function Workspaces() {
    const [items, setItems] = useState([]);
    const [editingId, setEditingId] = useState(null);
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
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Workspaces</h1>
            <ErrorMessage message={error} />
            <WorkspaceForm onSubmit={handleCreate} />
            {items.length === 0 && <p>No workspaces yet.</p>}

            {items.map((w) =>
                editingId === w._id ? (
                    <WorkspaceForm key={w._id} initial={w}
                        onSubmit={(data) => handleUpdate(w._id, data)}
                        onCancel={() => setEditingId(null)} />
                ) : (
                    <div key={w._id} className="rounded-lg bg-white p-4 shadow">
                        <h2 className="font-bold">{w.name} <span className="text-sm text-gray-500">({w.role})</span></h2>
                        <p className="mb-3 text-gray-600">{w.description}</p>
                        <div className="flex gap-2">
                            <Link to={`/workspaces/${w._id}/members`} className="self-center text-blue-600">
                                Members
                            </Link>
                            <Link to={`/workspaces/${w._id}/projects`} className="self-center text-blue-600">
                                Projects
                            </Link>
                            {["owner", "admin"].includes(w.role) && (
                                <Button onClick={() => setEditingId(w._id)}>Edit</Button>
                            )}
                            {w.role === "owner" && (
                                <Button onClick={() => handleDelete(w._id)}>Delete</Button>
                            )}
                        </div>
                    </div>
                )
            )}
        </div>
    );
}

export default Workspaces;