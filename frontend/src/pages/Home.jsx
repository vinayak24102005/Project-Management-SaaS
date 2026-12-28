import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";

function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-4 p-8">
      <h1 className="text-2xl font-bold">Hello, {user.name}</h1>
      <Button onClick={logout}>Logout</Button>
    </div>
  );
}

export default Home;