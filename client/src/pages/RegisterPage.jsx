import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL, AUTH_TOKEN_KEY, AUTH_USER_KEY, notifyAuthChanged, responseError } from "../utils/api";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error(await responseError(response, "Unable to create your account."));
      const result = await response.json();
      if (!result.access_token) throw new Error("The server did not return an access token.");
      localStorage.setItem(AUTH_TOKEN_KEY, result.access_token);
      if (result.user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
      notifyAuthChanged();
      navigate("/", { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <section className="form-panel">
        <p className="eyebrow">Join the library</p>
        <h1>Create an account</h1>
        <form onSubmit={submit}>
          <label>Name
            <input name="name" type="text" autoComplete="name" required value={form.name} onChange={updateField} />
          </label>
          <label>Email
            <input name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={updateField} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="form-switch">Already registered? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  );
}
