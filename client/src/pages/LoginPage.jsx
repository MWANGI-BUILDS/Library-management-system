import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API_URL, AUTH_TOKEN_KEY, AUTH_USER_KEY, notifyAuthChanged, responseError } from "../utils/api";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error(await responseError(response, "Unable to log in."));
      const result = await response.json();
      if (!result.access_token) throw new Error("The server did not return an access token.");
      localStorage.setItem(AUTH_TOKEN_KEY, result.access_token);
      if (result.user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
      notifyAuthChanged();
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Unable to log in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <section className="form-panel">
        <p className="eyebrow">Welcome back</p>
        <h1>Log in</h1>
        <form onSubmit={submit}>
          <label>Email
            <input name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="current-password" minLength="8" required value={form.password} onChange={updateField} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p className="form-switch">New here? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
