import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { API_URL } from "../config/api";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to log in");
      }

      login(data.token, data.user);
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page login-page">
      <section className="auth-visual login-visual">
        <div className="auth-visual-overlay"></div>

        <Link to="/" className="auth-brand">
          <span className="auth-brand-mark">R</span>
          <span>RENTAL SCOUT</span>
        </Link>

        <div className="auth-visual-content">
          <span className="auth-kicker">YOUR SPACE. YOUR STORY.</span>
          <h1>Welcome back to a place that feels like yours.</h1>
          <p>
            Pick up where you left off. Your saved homes and next opportunity
            are waiting.
          </p>
        </div>

        <div className="auth-visual-footer">
          <span>Find a place to call yours.</span>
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
            <span className="auth-kicker">MEMBER ACCESS</span>
            <h2>Welcome back.</h2>
            <p>Enter your details to access your account.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="auth-switch">
            <span>New to Rental Scout?</span>
            <Link to="/signup">Create an account</Link>
          </div>

          <p className="auth-legal">
            By continuing, you agree to use Rental Scout responsibly.
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
