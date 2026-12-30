import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Button from "../components/Button";
import Input from "../components/Input";
import PageHeader from "../components/PageHeader";
import { ErrorMessage } from "../components/Status";

function Profile() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: user.name, email: user.email, password: "", confirm: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const data = { name: form.name };
    if (form.email !== user.email) data.email = form.email;
    if (form.password) data.password = form.password;
    if (data.email || data.password) data.confirm = form.confirm;

    try {
      await updateProfile(data);
      setForm({ ...form, password: "", confirm: "" });
      showToast("Profile updated");
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="max-w-md space-y-6">
      <PageHeader title="Profile" description="Change your name, email or password." />
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-5">
        <ErrorMessage message={error} />
        <Input label="Name" name="name" required value={form.name} onChange={change} />
        <Input label="Email" name="email" type="email" required value={form.email} onChange={change} />
        <Input label="New password" name="password" type="password" minLength={6}
          value={form.password} onChange={change} />
        <Input label="Current password (to change email or password)" name="confirm"
          type="password" value={form.confirm} onChange={change} />
        <Button>Save changes</Button>
      </form>
    </div>
  );
}

export default Profile;
