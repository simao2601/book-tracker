import { useState } from "react";
import { login, register } from "../api/auth.js";

function AuthForm({ onAuth }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  function handleSwitch() {
    setIsNew(!isNew);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.email.trim() || !form.password || (isNew && !form.name.trim())) {
      setError("Please fill in all fields");
      return;
    }
    if (isNew && form.password.length < 8) {
      setError("Password must have at least 8 characters");
      return;
    }
    try {
      const user = isNew
        ? await register(form)
        : await login({ email: form.email, password: form.password });
      onAuth(user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth">
      <h1>Book Tracker</h1>
      <form onSubmit={handleSubmit} noValidate>
        <h2>{isNew ? "Create your bookcase" : "Log in to your bookcase"}</h2>
        {isNew && (
          <label>
            Name
            <input
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
            />
          </label>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isNew ? "new-password" : "current-password"}
            value={form.password}
            onChange={handleChange}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="primary">
          {isNew ? "Sign up" : "Log in"}
        </button>
      </form>
      <p>
        {isNew ? "Already have an account?" : "New here?"}{" "}
        <button type="button" className="link" onClick={handleSwitch}>
          {isNew ? "Log in" : "Create an account"}
        </button>
      </p>
    </main>
  );
}

export default AuthForm;