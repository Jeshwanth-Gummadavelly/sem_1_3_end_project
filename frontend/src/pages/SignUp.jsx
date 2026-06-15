import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../api.js";
import "../auth.css";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Please fill all fields.");
      return;
    }

    try {
      setSaving(true);
      await signupUser(form);
      setMessage("Account created and saved in PostgreSQL.");
      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo" />
        <h1>Create Account</h1>
        <p className="auth-subtitle">Join Catalog IQ and save your product discovery workspace.</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Full Name</label>
            <input
              type="text"
              value={form.name}
              placeholder="Enter your full name"
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </div>

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              value={form.email}
              placeholder="Enter your email"
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              placeholder="Create a strong password"
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </div>

          {message && <div className="auth-message success">{message}</div>}
          {error && <div className="auth-message error">{error}</div>}

          <button className="auth-btn" type="submit" disabled={saving}>
            {saving ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="divider">CATALOG ACCESS</div>

        <div className="social-grid">
          <button className="social-btn" type="button">Google</button>
          <button className="social-btn" type="button">GitHub</button>
        </div>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}
