import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import { Loading, ErrorMessage } from "../components/Status";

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

  const { summary, projectProgress, myTasks, recentActivity } = data;
  const stats = [
    ["Projects", summary.totalProjects],
    ["Tasks", summary.totalTasks],
    ["My open tasks", summary.myOpenTasks],
    ["Overdue", summary.overdueTasks],
    ["Completed", `${summary.completionPercentage}%`],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-lg bg-white p-4 shadow">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-2">
        <h2 className="font-bold">Project progress</h2>
        {projectProgress.map((p) => (
          <div key={p._id}>
            <p className="text-sm">{p.name} ({p.progress}%)</p>
            <progress className="w-full" value={p.progress} max="100" />
          </div>
        ))}
      </section>

      <section>
        <h2 className="font-bold">My tasks</h2>
        {myTasks.map((t) => <p key={t._id}>{t.title} · {t.project?.name}</p>)}
      </section>

      <section>
        <h2 className="font-bold">Recent activity</h2>
        {recentActivity.map((a) => <p key={a._id} className="text-sm">{a.summary}</p>)}
      </section>
    </div>
  );
}

export default Dashboard;