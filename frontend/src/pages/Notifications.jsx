import { useEffect, useState } from "react";
import api from "../api/api";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { ErrorMessage, Empty } from "../components/Status";
import { formatDate } from "../constants";

function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const showError = (err) =>
    setError(err.response?.data?.message || "Something went wrong");

  const load = () =>
    api.get("/collaboration/notifications?limit=100")
      .then((res) => setItems(res.data.notifications));

  useEffect(() => {
    load().catch(showError);
  }, []);

  const markRead = (url) => api.put(url).then(load).catch(showError);

  const hasUnread = items.some((n) => !n.readAt);

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Notifications">
        {hasUnread && (
          <Button variant="secondary" onClick={() => markRead("/collaboration/notifications/read-all")}>
            Mark all as read
          </Button>
        )}
      </PageHeader>
      <ErrorMessage message={error} />
      {items.length === 0 && (
        <Empty title="No notifications">Invites, assignments and comments show up here.</Empty>
      )}
      {items.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
          {items.map((n) => (
            <li key={n._id} className={`flex items-start gap-3 p-4 ${n.readAt ? "" : "bg-indigo-50"}`}>
              <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${n.readAt ? "bg-line" : "bg-brand"}`} />
              <div className="flex-1">
                <p>{n.message}</p>
                <p className="text-xs text-muted">{formatDate(n.createdAt)}</p>
              </div>
              {!n.readAt && (
                <button className="text-sm font-semibold text-brand"
                  onClick={() => markRead(`/collaboration/notifications/${n._id}/read`)}>
                  Mark as read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Notifications;
