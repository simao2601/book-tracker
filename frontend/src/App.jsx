import { useEffect, useState } from "react";
import { getMe, logout } from "./api/auth.js";
import AuthForm from "./components/AuthForm.jsx";
import Library from "./components/Library.jsx";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUser() {
      try {
        setUser(await getMe());
      } catch (err) {
        if (err.status !== 401) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  async function handleLogout() {
    await logout();
    setUser(null);
  }

  if (loading) {
    return <main>Loading...</main>;
  }

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
      </main>
    );
  }

  if (!user) {
    return <AuthForm onAuth={setUser} />;
  }

  return <Library user={user} onLogout={handleLogout} />;
}

export default App;