import { useState } from "react";
import Button from "./Button";
import Input, { Select } from "./Input";

function TaskForm({ initial, members, canAssign, onSubmit, onCancel, className = "" }) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    priority: initial?.priority || "medium",
    dueDate: initial?.dueDate?.slice(0, 10) || "",
    assignee: initial?.assignee?._id || "",
  });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className={`grid gap-3 rounded-xl border border-brand bg-white p-4 ${className}`}>
      <Input label="Title" name="title" required autoFocus value={form.title} onChange={change} />
      <Input label="Description" name="description" value={form.description} onChange={change} />
      <Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={change} />
      <Select label="Priority" name="priority" value={form.priority} onChange={change}>
        {["low", "medium", "high", "urgent"].map((p) => <option key={p}>{p}</option>)}
      </Select>
      {canAssign && (
        <Select label="Assignee" name="assignee" value={form.assignee} onChange={change}>
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m._id} value={m.user?._id}>{m.user?.name}</option>
          ))}
        </Select>
      )}
      <div className="flex gap-2 self-end">
        <Button>{initial ? "Save changes" : "Add task"}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

export default TaskForm;
