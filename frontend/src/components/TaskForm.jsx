import { useState } from "react";
import Button from "./Button";
import Input from "./Input";
const select = "w-full rounded-lg border border-gray-300 px-3 py-2";

function TaskForm({ initial, members, canAssign, onSubmit, onCancel }) {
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
    const ok = await onSubmit(form);
    if (ok && !initial) {
      setForm({ title: "", description: "", priority: "medium", dueDate: "", assignee: "" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-white p-4 shadow">
      <Input label="Title" name="title" required value={form.title} onChange={change} />
      <Input label="Description" name="description" value={form.description} onChange={change} />
      <Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={change} />
      <select name="priority" value={form.priority} onChange={change} className={select}>
        {["low", "medium", "high", "urgent"].map((p) => <option key={p}>{p}</option>)}
      </select>
      {canAssign && (
        <select name="assignee" value={form.assignee} onChange={change} className={select}>
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m._id} value={m.user?._id}>{m.user?.name}</option>
          ))}
        </select>
      )}
      <div className="flex gap-2">
        <Button>{initial ? "Save" : "Add task"}</Button>
        {onCancel && <Button type="button" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

export default TaskForm;