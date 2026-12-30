import { useEffect, useState } from "react";
import * as service from "../api/comments";
import { useAuth } from "../context/AuthContext";
import Button from "./Button";
import { ErrorMessage } from "./Status";

function Comments({ taskId, isAdmin }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const showError = (err) =>
    setError(err.response?.data?.message || "Something went wrong");

  const load = () =>
    service.getComments(taskId).then((res) => setComments(res.data.comments));

  useEffect(() => {
    load().catch(showError);
  }, [taskId]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      showError(err);
    }
  };

  const reset = () => {
    setText("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await run(() =>
      editingId
        ? service.editComment(editingId, text)
        : service.addComment(taskId, text)
    );
    if (ok) reset();
  };

  return (
    <div className="space-y-2 border-t pt-2">
      <ErrorMessage message={error} />

      {comments.map((c) => (
        <div key={c._id} className="text-sm">
          <p><b>{c.author?.name}</b>: {c.body} {c.editedAt && "(edited)"}</p>
          {c.author?._id === user._id && (
            <button className="mr-2 text-blue-600"
              onClick={() => { setEditingId(c._id); setText(c.body); }}>
              Edit
            </button>
          )}
          {(c.author?._id === user._id || isAdmin) && (
            <button className="text-red-600"
              onClick={() => run(() => service.deleteComment(c._id))}>
              Delete
            </button>
          )}
        </div>
      ))}

      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea required maxLength={2000} value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment"
          className="w-full rounded border border-gray-300 p-2 text-sm" />
        <Button>{editingId ? "Save" : "Comment"}</Button>
        {editingId && (
          <Button type="button" className="ml-2" onClick={reset}>Cancel</Button>
        )}
      </form>
    </div>
  );
}

export default Comments;