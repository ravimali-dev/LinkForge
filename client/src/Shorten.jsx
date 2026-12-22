import { useState } from "react";
import MyLinks from "./MyLinks";

function Shorten() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState("");

  const handleShorten = async (e) => {
    e.preventDefault();

    const res = await fetch(`${import.meta.env.VITE_API_URL}/url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    setResult(data.shortUrl || data.error);
  };

  return (
    <>
      <form onSubmit={handleShorten}>
        <h2>Shorten your URL</h2>
        <input type="url" placeholder="Paste your long URL here" value={url}
          onChange={(e) => setUrl(e.target.value)} />
        <button>Shorten</button>
        <p>{result}</p>
      </form>

      <MyLinks key={result} />
    </>
  );
}

export default Shorten;