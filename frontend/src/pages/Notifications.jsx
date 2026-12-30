import { useEffect, useState } from "react";
import api from "../api/api";
import Button from "../components/Button";
import { ErrorMessage } from "../components/Status";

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

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Notifications</h1>
      <ErrorMessage message={error} />
      <Button onClick={() => markRead("/collaboration/notifications/read-all")}>
        Mark all read
      </Button>
      {items.length === 0 && <p>No notifications.</p>}
      {items.map((n) => (
        <div key={n._id} className={`rounded-lg p-3 shadow ${n.readAt ? "bg-white" : "bg-blue-50"}`}>
          <p>{n.message}</p>
          {!n.readAt && (
            <button className="text-sm text-blue-600"
              onClick={() => markRead(`/collaboration/notifications/${n._id}/read`)}>
              Mark read
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default Notifications;