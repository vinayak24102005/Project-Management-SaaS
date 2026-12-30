import { useEffect, useState } from "react";
import * as service from "../api/comments";
import { useAuth } from "../context/AuthContext";
import Button from "./Button";
import { ErrorMessage } from "./Status";
import { fieldClass } from "./Input";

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
    <div className="space-y-2 border-t border-line pt-3">
      <ErrorMessage message={error} />

      {comments.map((c) => (
        <div key={c._id} className="rounded-lg bg-paper p-2 text-sm">
          <p className="font-semibold">{c.author?.name}</p>
          <p className="break-words">{c.body} {c.editedAt && <span className="text-muted">(edited)</span>}</p>
          {c.author?._id === user._id && (
            <button className="mr-3 text-brand"
              onClick={() => { setEditingId(c._id); setText(c.body); }}>
              Edit
            </button>
          )}
          {(c.author?._id === user._id || isAdmin) && (
            <button className="text-red-700"
              onClick={() => run(() => service.deleteComment(c._id))}>
              Delete
            </button>
          )}
        </div>
      ))}

      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea required maxLength={2000} value={text} rows={2}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment" aria-label="Comment"
          className={fieldClass} />
        <div className="flex gap-2">
          <Button>{editingId ? "Save" : "Comment"}</Button>
          {editingId && <Button type="button" variant="secondary" onClick={reset}>Cancel</Button>}
        </div>
      </form>
    </div>
  );
}

export default Comments;
