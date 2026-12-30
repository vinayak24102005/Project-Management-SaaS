import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/api";
import FlowBar from "../components/FlowBar";
import PageHeader from "../components/PageHeader";
import { Loading, ErrorMessage } from "../components/Status";
import { formatDate } from "../constants";

function Panel({ title, children }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Dashboard() {
  const { workspaceId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/workspace/${workspaceId}/dashboard`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Something went wrong"));
  }, [workspaceId]);

  if (error) return <ErrorMessage message={error} />;
  if (!data) return <Loading />;

  const { summary, tasksByStatus, projectProgress, myTasks, recentActivity } = data;
  const stats = [
    ["Projects", summary.totalProjects],
    ["Tasks", summary.totalTasks],
    ["My open tasks", summary.myOpenTasks],
    ["Overdue", summary.overdueTasks],
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" />

      <section className="rounded-xl bg-white p-6 border border-line">
        <p className="font-display text-2xl font-bold">
          {summary.completionPercentage}% of all tasks are done
        </p>
        <div className="mt-4"><FlowBar counts={tasksByStatus} /></div>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className={`text-2xl font-bold ${label === "Overdue" && value > 0 ? "text-red-700" : ""}`}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="My tasks">
          {myTasks.length === 0 && <p className="text-sm text-muted">Nothing is assigned to you.</p>}
          <ul className="divide-y divide-line">
            {myTasks.map((t) => (
              <li key={t._id} className="flex justify-between gap-3 py-2">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-sm text-muted">{t.project?.name}</p>
                </div>
                <span className="shrink-0 text-sm text-muted">{formatDate(t.dueDate)}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Project progress">
          {projectProgress.length === 0 && <p className="text-sm text-muted">No projects yet.</p>}
          <div className="space-y-4">
            {projectProgress.map((p) => (
              <Link key={p._id} to={`/workspaces/${workspaceId}/projects/${p._id}`} className="block">
                <p className="flex justify-between text-sm font-medium">
                  {p.name} <span className="text-muted">{p.progress}%</span>
                </p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full bg-done" style={{ width: `${p.progress}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Recent activity">
        {recentActivity.length === 0 && <p className="text-sm text-muted">No activity yet.</p>}
        <ul className="space-y-2 text-sm">
          {recentActivity.map((a) => (
            <li key={a._id} className="flex justify-between gap-3">
              {a.summary}
              <span className="shrink-0 text-muted">{formatDate(a.createdAt)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export default Dashboard;
