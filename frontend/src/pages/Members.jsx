import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as service from "../api/WorkspaceApi";
import Button from "../components/Button";
import Input, { Select, fieldClass } from "../components/Input";
import PageHeader from "../components/PageHeader";
import { Loading, ErrorMessage, Badge } from "../components/Status";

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
    <div className="space-y-6">
      <PageHeader title="Members" description="People need a ProjectFlow account before you can add them." />
      <ErrorMessage message={error} />

      {canManage && (
        <form onSubmit={handleAdd} className="grid items-end gap-3 rounded-xl border border-line bg-white p-5 sm:grid-cols-[1fr_10rem_auto]">
          <Input label="Email" type="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="member">Member</option>
            {isOwner && <option value="admin">Admin</option>}
          </Select>
          <Button>Add member</Button>
        </form>
      )}

      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {members.map((m) => (
          <li key={m._id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="grid size-10 place-items-center rounded-full bg-indigo-100 font-semibold uppercase text-indigo-800">
              {m.user?.name?.[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{m.user?.name}</p>
              <p className="truncate text-sm text-muted">{m.user?.email}</p>
            </div>
            {isOwner && m.role !== "owner" ? (
              <select value={m.role} aria-label={`Role of ${m.user?.name}`}
                onChange={(e) => run(() => service.changeRole(workspaceId, m._id, e.target.value))}
                className={`${fieldClass} !w-32`}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            ) : (
              <Badge className="bg-slate-100 text-slate-700">{m.role}</Badge>
            )}
            {(isOwner ? m.role !== "owner" : canManage && m.role === "member") && (
              <Button variant="danger" onClick={() => handleRemove(m._id)}>Remove</Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Members;
