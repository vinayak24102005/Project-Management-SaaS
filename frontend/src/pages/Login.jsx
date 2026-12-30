import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";
import Input from "../components/Input";
import AuthShell from "../components/AuthShell";
import { ErrorMessage } from "../components/Status";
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
            showToast("Login Failed", "error");
        }
    }
    return (
        <AuthShell title="Log in">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <ErrorMessage message={error} />
                <Input label="Email" type="email" required value={email}
                    onChange={(e) => setEmail(e.target.value)} />
                <Input label="Password" type="password" required value={password}
                    onChange={(e) => setPassword(e.target.value)} />
                <Button disabled={submitting} type="submit">
                    {submitting ? "Logging in..." : "Log in"}
                </Button>
                <p className="text-sm text-muted">No account? <Link to="/register" className="font-semibold text-brand">Register</Link></p>
            </form>
        </AuthShell>
    )
}
export default Login;
