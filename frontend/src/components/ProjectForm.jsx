import { useState } from "react";
import Button from "./Button";
import Input, { Select } from "./Input";

function ProjectForm({ initial, onSubmit, onCancel }) {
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
    await onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border border-brand bg-white p-5 sm:grid-cols-2">
      <Input label="Name" name="name" required autoFocus value={form.name} onChange={change} />
      <Input label="Description" name="description" value={form.description} onChange={change} />
      <Input label="Start date" name="startDate" type="date" value={form.startDate} onChange={change} />
      <Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={change} />
      <Select label="Status" name="status" value={form.status} onChange={change}>
        {["planned", "active", "on-hold", "completed"].map((s) => <option key={s}>{s}</option>)}
      </Select>
      <div className="flex gap-2 self-end">
        <Button>{initial ? "Save changes" : "Create project"}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

export default ProjectForm;
