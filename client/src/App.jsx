import { useState } from "react";
import Shorten from "./Shorten";

function App() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const path = isRegister ? "/auth/register" : "/auth/login";
    const body = isRegister ? { username, email, password } : { email, password };

    const res = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) return setMessage(data.error);

    if (isRegister) {
      setIsRegister(false);
      setMessage("Account created, please log in");
    } else {
      localStorage.setItem("token", data.token);
      setIsLoggedIn(true);
      setMessage("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  if (isLoggedIn) {
    return (
      <>
        <button onClick={handleLogout}>Log out</button>
        <Shorten />
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isRegister ? "Create account" : "Log in"}</h2>
      {isRegister && (
        <input placeholder="Username" value={username}
          onChange={(e) => setUsername(e.target.value)} />
      )}
      <input type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <button>{isRegister ? "Sign up" : "Log in"}</button>
      <button type="button" onClick={() => { setIsRegister(!isRegister); setMessage(""); }}>
        {isRegister ? "Back to login" : "Create new account"}
      </button>
      <p>{message}</p>
    </form>
  );
}

export default App;