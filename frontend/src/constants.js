export const STAGES = [
  { id: "todo", label: "To do", color: "bg-todo" },
  { id: "in-progress", label: "In progress", color: "bg-progress" },
  { id: "in-review", label: "In review", color: "bg-review" },
  { id: "done", label: "Done", color: "bg-done" },
];

export const PROJECT_STATUS = {
  planned: "bg-slate-100 text-slate-700",
  active: "bg-indigo-100 text-indigo-800",
  "on-hold": "bg-amber-100 text-amber-800",
  completed: "bg-emerald-100 text-emerald-800",
};

export const PRIORITY = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-sky-100 text-sky-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800",
};

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }) : "";
