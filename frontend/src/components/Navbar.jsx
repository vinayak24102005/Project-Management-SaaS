import { useAuth } from "../context/AuthContext";
import Button from "./Button";

function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-white px-4 py-3 sm:px-8">
      <Button variant="secondary" onClick={onMenuClick} className="md:hidden">Menu</Button>
      <div className="ml-auto flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-brand font-semibold uppercase text-white">
          {user.name?.[0]}
        </span>
        <span className="hidden text-sm font-semibold sm:block">{user.name}</span>
        <Button variant="secondary" onClick={logout}>Log out</Button>
      </div>
    </header>
  );
}

export default Navbar;
