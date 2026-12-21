import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isRegister) await register(form);
      else await login(form.email, form.password);
      navigate(location.state?.from || "/my-trips", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold">{isRegister ? "Create your account" : "Welcome back"}</h1>
        {isRegister && (
          <div>
            <label htmlFor="name" className="mb-1 block font-medium">Name</label>
            <input id="name" required autoComplete="name" className="field" value={form.name} onChange={set("name")} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1 block font-medium">Email</label>
          <input id="email" type="email" required autoComplete="email" className="field" value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-medium">Password</label>
          <input id="password" type="password" required minLength={8} autoComplete={isRegister ? "new-password" : "current-password"}
            className="field" value={form.password} onChange={set("password")} />
          {isRegister && <p className="mt-1 text-sm text-ink/60">At least 8 characters.</p>}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Please wait…" : isRegister ? "Sign up" : "Log in"}
        </button>
        <p className="text-center text-sm">
          {isRegister ? "Already have an account? " : "New to TravelMate? "}
          <Link to={isRegister ? "/login" : "/register"} state={location.state} className="font-bold text-lagoon underline">
            {isRegister ? "Log in" : "Sign up"}
          </Link>
        </p>
      </form>
    </div>
  );
}
