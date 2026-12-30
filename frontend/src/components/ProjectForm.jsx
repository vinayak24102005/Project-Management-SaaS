import { useState } from "react";
import Button from "./Button";
import Input from "./Input";

function ProjectForm({ initial, onSubmit }) {
    const [form, setForm] = useState({
        name: initial?.name || "",
        description: initial?.description || "",
        status: initial?.status || "planned",
        startDate: initial?.startDate?.slice(0, 10) || "",
        dueDate: initial?.dueDate?.slice(0, 10) || "",
    });

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const ok = await onSubmit(form);
        if (ok && !initial) {
            setForm({ name: "", description: "", status: "planned", startDate: "", dueDate: "" });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-white p-4 shadow">
            <Input label="Name" name="name" required value={form.name} onChange={change} />
            <Input label="Description" name="description" value={form.description} onChange={change} />
            <Input label="Start date" name="startDate" type="date" value={form.startDate} onChange={change} />
            <Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={change} />
            <select name="status" value={form.status} onChange={change}
                className="mr-2 rounded-lg border border-gray-300 px-3 py-2">
                {["planned", "active", "on-hold", "completed"].map((s) => (
                    <option key={s}>{s}</option>
                ))}
            </select>
            <Button>{initial ? "Save" : "Create"}</Button>
        </form>
    );
}

export default ProjectForm;