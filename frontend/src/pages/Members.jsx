import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as service from "../api/WorkspaceApi";
import Button from "../components/Button";
import Input from "../components/Input";
import { Loading, ErrorMessage } from "../components/Status";

function Members() {
  const { workspaceId } = useParams();
  const [members, setMembers] = useState([]);
  const [myRole, setMyRole] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const showError = (err) =>
    setError(err.response?.data?.message || "Something went wrong");

  const loadMembers = async () => {
    const res = await service.getMembers(workspaceId);
    setMembers(res.data.members);
  };

  useEffect(() => {
    Promise.all([
      service.getWorkspace(workspaceId).then((res) => setMyRole(res.data.role)),
      loadMembers(),
    ])
      .catch(showError)
      .finally(() => setLoading(false));
  }, [workspaceId]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadMembers();
      return true;
    } catch (err) {
      showError(err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const ok = await run(() => service.addMember(workspaceId, { email, role }));
    if (ok) setEmail("");
  };

  const handleRemove = (id) => {
    if (window.confirm("Remove this member?")) {
      run(() => service.removeMember(workspaceId, id));
    }
  };

  if (loading) return <Loading />;

  const isOwner = myRole === "owner";
  const canManage = isOwner || myRole === "admin";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Members</h1>
      <ErrorMessage message={error} />

      {canManage && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-lg bg-white p-4 shadow">
          <Input label="Email" type="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <select value={role} onChange={(e) => setRole(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2">
            <option value="member">Member</option>
            {isOwner && <option value="admin">Admin</option>}
          </select>
          <Button className="ml-2">Add</Button>
        </form>
      )}

      {members.map((m) => (
        <div key={m._id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-4 shadow">
          <div>
            <p className="font-bold">{m.user?.name}</p>
            <p className="text-sm text-gray-500">{m.user?.email}</p>
          </div>
          <div className="flex gap-2">
            {isOwner && m.role !== "owner" ? (
              <select value={m.role}
                onChange={(e) => run(() => service.changeRole(workspaceId, m._id, e.target.value))}
                className="rounded-lg border border-gray-300 px-2">
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            ) : (
              <span className="self-center">{m.role}</span>
            )}
            {(isOwner ? m.role !== "owner" : canManage && m.role === "member") && (
              <Button onClick={() => handleRemove(m._id)}>Remove</Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Members;