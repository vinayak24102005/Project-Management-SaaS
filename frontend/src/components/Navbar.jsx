import { useAuth } from "../context/AuthContext";
import Button from "./Button";

function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b bg-white p-4">
      <button onClick={onMenuClick} className="md:hidden">☰ Menu</button>
      <p className="hidden md:block">Hello, {user.name}</p>
      <Button onClick={logout}>Logout</Button>
    </header>
  );
}

export default Navbar;