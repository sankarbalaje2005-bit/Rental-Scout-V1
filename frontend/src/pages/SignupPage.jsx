import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config/api";

function SignupPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        if (Array.isArray(data.errors) && data.errors.length > 0) {
          throw new Error(
            data.errors.map((item) => item.message || item).join(", "),
          );
        }

        throw new Error(data.message || "Unable to create your account");
      }

      setSuccess(data.message || "Account created successfully!");
      setForm({
        name: "",
        email: "",
        password: "",
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page signup-page">
      <section className="auth-visual signup-visual">
        <div className="auth-visual-overlay"></div>

        <Link to="/" className="auth-brand">
          <span className="auth-brand-mark">R</span>
          <span>RENTAL SCOUT</span>
        </Link>

        <div className="auth-visual-content">
          <span className="auth-kicker">A NEW CHAPTER STARTS HERE</span>
          <h1>Every great story begins with the right place.</h1>
          <p>
            Create your account and explore spaces that match the way you want
            to live.
          </p>
        </div>

        <div className="auth-visual-footer">
          <span>Your next chapter starts here.</span>
          <span>RENTAL SCOUT</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-container">
          <Link to="/" className="auth-mobile-brand">
            <span className="auth-brand-mark">R</span>
            RENTAL SCOUT
          </Link>

          <div className="auth-form-heading">
            <span className="auth-kicker">CREATE YOUR ACCOUNT</span>
            <h2>Make yourself at home.</h2>
            <p>Set up your account to start exploring properties.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                type="text"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                name="password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-success" role="status">
                {success}
                <span>
                  {" "}
                  You can now <Link to="/login">sign in</Link>.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create account"}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="auth-switch">
            <span>Already have an account?</span>
            <Link to="/login">Sign in</Link>
          </div>

          <p className="auth-legal">
            Your account helps you keep track of the places you love.
          </p>
        </div>
      </section>
    </main>
  );
}

export default SignupPage;
