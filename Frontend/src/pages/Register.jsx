import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";
import { api } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await api.register(form);
      setSuccess("Account created! Redirecting...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create account" subtitle="Join and get started">
      <Alert message={error} />
      <Alert type="success" message={success} />
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[#8892a4]">Username</label>
          <input
            name="username"
            placeholder="Choose a username"
            value={form.username}
            onChange={handle}
            required
            className="w-full rounded-lg border border-[#2e3250] bg-[#22263a] px-3.5 py-2.5 text-sm text-white placeholder-[#8892a4] outline-none focus:border-[#6c63ff] transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[#8892a4]">Password</label>
          <input
            name="password"
            type="password"
            placeholder="Min 6 characters"
            value={form.password}
            onChange={handle}
            required
            className="w-full rounded-lg border border-[#2e3250] bg-[#22263a] px-3.5 py-2.5 text-sm text-white placeholder-[#8892a4] outline-none focus:border-[#6c63ff] transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-[#6c63ff] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5a52e0] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Spinner /> : "Register"}
        </button>
      </form>
      <p className="mt-5 text-center text-xs text-[#8892a4]">
        Already have an account?{" "}
        <Link to="/login" className="text-[#6c63ff] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
