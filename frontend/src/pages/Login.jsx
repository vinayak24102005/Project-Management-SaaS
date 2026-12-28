import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";
import Input from "../components/Input";
import { useToast } from "../context/ToastContext";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { login } = useAuth();
    const { showToast } = useToast();

    const handleSubmit = async (e) => { 
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try{
            await login({email,password});
            showToast("Login Successful");
        }catch(err){
            setError(err.response?.data?.message || "Login Failed");
            setSubmitting(false);
            showToast("Login Failed");
        }
    }
    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm mx-auto mt-20">
            <h1 className="text-2xl font-bold text-center">Login</h1>
            <Input
                label="Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <Input
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <Button
                disabled={submitting}
                type="submit">
                {submitting ? "Logging in..." : "Login"}            
            </Button>
            <p>No Account? <Link to="/register" className="text-blue-600">Register</Link></p>
        </form>
    )
}
export default Login;