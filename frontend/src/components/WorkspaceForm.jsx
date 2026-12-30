import { useState } from "react";
import Button from "./Button";
import Input from "./Input";

function WorkspaceForm({ initial, onSubmit, onCancel }) {
    const [name, setName] = useState(initial?.name || "");
    const [description, setDescription] = useState(initial?.description || "");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const ok = await onSubmit({ name, description });
        setSaving(false);
        if (ok && !initial) {
            setName("");
            setDescription("");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-white p-4 shadow">
            <Input label="Name" required maxLength={100} value={name}
                onChange={(e) => setName(e.target.value)} />
            <Input label="Description" maxLength={500} value={description}
                onChange={(e) => setDescription(e.target.value)} />
            <div className="flex gap-2">
                <Button disabled={saving}>{initial ? "Save" : "Create"}</Button>
                {onCancel && <Button type="button" onClick={onCancel}>Cancel</Button>}
            </div>
        </form>
    );
}

export default WorkspaceForm;