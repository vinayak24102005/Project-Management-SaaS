import {useState} from 'react'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import GenderRadio from '../components/GenderRedio'
import { useToast } from '../context/ToastContext'

function Register() {
    // const [name, setName] = useState("");
    // const [email, setEmail] = useState("");
    // const [password, setPassword] = useState("");
    // const [age, setAge] = useState("");
    // const [gender, setGender] = useState("");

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
            showToast("Registration Failed");
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm mx-auto mt-20">
            <h1 className="text-2xl font-bold text-center">Register</h1>
            <Input
                label="Name*"
                type="text"
                required
                value={regData.name}
                onChange={(e) => setRegData({...regData, name: e.target.value})}
            />
            <Input  
                label="Email*"
                type="email"
                required
                value={regData.email}
                onChange={(e) => setRegData({...regData, email: e.target.value})}
            />
            <Input
                label="Password*"
                type="password"
                required
                value={regData.password}
                onChange={(e) => setRegData({...regData, password: e.target.value})}
            />
            <Input
                label="Age*"
                type="number"
                required
                value={regData.age}
                onChange={(e) => setRegData({...regData, age: e.target.value})}
            />
            <GenderRadio
                label="Gender*"
                name="gender"
                value={regData.gender}
                onChange={(e) => setRegData({...regData, gender: e.target.value})}
            />
            <Button
                disabled={submitting}
                type="submit">
                {submitting ? "Registering..." : "Register"}            
            </Button>
            <p>Already have an account? <Link to="/login" className="text-blue-600">Login</Link></p>
        </form>
    );
}

export default Register;