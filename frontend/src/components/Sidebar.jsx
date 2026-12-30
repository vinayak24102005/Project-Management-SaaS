import { NavLink, useMatch } from "react-router-dom";
import Logo from "./Logo";

const linkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
  }`;

function Sidebar({ open, onClose }) {
  const match = useMatch("/workspaces/:workspaceId/*");
  const base = match && `/workspaces/${match.params.workspaceId}`;

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/50 md:hidden" onClick={onClose} />}
      <aside
        className={`${open ? "block" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 shrink-0 overflow-y-auto bg-ink p-4 text-white md:sticky md:top-0 md:block md:h-screen`}
      >
        <div className="mb-8 px-3 pt-2"><Logo /></div>
        <nav className="space-y-1" onClick={onClose}>
          <NavLink to="/" end className={linkClass}>Workspaces</NavLink>
          {base && (
            <div className="my-2 ml-3 space-y-1 border-l border-white/20 pl-3">
              <NavLink to={`${base}/dashboard`} className={linkClass}>Dashboard</NavLink>
              <NavLink to={`${base}/projects`} className={linkClass}>Projects</NavLink>
              <NavLink to={`${base}/members`} className={linkClass}>Members</NavLink>
            </div>
          )}
          <NavLink to="/notifications" className={linkClass}>Notifications</NavLink>
          <NavLink to="/profile" className={linkClass}>Profile</NavLink>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
