import { useState } from "react";
import type { FormEvent } from "react";

import { useNavigate } from "react-router";
import axios from "axios";

import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();

  // Access login function from Context
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter your email and password");
      return;
    }

    try {
      setLoading(true);

      // Login through AuthContext
      await login({
        email: email.trim(),
        password,
      });

      navigate("/", { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setError("Invalid email or password");
      } else {
        setError("Unable to log in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">S</div>

          <h1>StaffHub</h1>

          <p className="subtitle">Sign in to your account</p>
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <form className="employee-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="primary-button login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="login-footer">Employee Management System</p>
      </div>
    </div>
  );
};

export default Login;
