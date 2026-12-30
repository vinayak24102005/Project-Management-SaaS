import {useState} from 'react'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import AuthShell from '../components/AuthShell'
import { ErrorMessage } from '../components/Status'
import GenderRadio from '../components/GenderRedio'
import { useToast } from '../context/ToastContext'

function Register() {

    const [regData, setRegData] = useState({
        name: "",
        email: "",
        password: "",
        age: "",
        gender: ""
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { register } = useAuth();
    const { showToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true)

        try{
            await register({
                name: regData.name,
                email: regData.email,
                password: regData.password,
                age: regData.age,
                gender: regData.gender
            });
            showToast("Registration Successful");
        }catch(err){
            setError(err.response?.data?.message || "Registration Failed"); 
            setSubmitting(false)
            showToast("Registration Failed", "error");
        }
    }

    const change = (field) => (e) => setRegData({ ...regData, [field]: e.target.value });

    return (
        <AuthShell title="Create your account">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <ErrorMessage message={error} />
                <Input label="Name" required value={regData.name} onChange={change("name")} />
                <Input label="Email" type="email" required value={regData.email} onChange={change("email")} />
                <Input label="Password (at least 6 characters)" type="password" required minLength={6}
                    value={regData.password} onChange={change("password")} />
                <Input label="Age" type="number" required min={1} value={regData.age} onChange={change("age")} />
                <GenderRadio label="Gender" name="gender" value={regData.gender} onChange={change("gender")} />
                <Button disabled={submitting} type="submit">
                    {submitting ? "Registering..." : "Register"}
                </Button>
                <p className="text-sm text-muted">Already have an account? <Link to="/login" className="font-semibold text-brand">Log in</Link></p>
            </form>
        </AuthShell>
    );
}

export default Register;
