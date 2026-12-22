import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL;

function MyLinks() {
  const [links, setLinks] = useState([]);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const loadLinks = async () => {
      const res = await fetch(`${API}/getMyUrls`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      if (res.ok) setLinks(data.showUrls);
    };

    loadLinks();
    window.addEventListener("focus", loadLinks); // tab pe wapas aate hi
    return () => window.removeEventListener("focus", loadLinks); // cleanup
  }, []);

  const copyLink = async (shortUrl) => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(shortUrl);
  };

  return (
    <ul>
      {links.map((link) => {
        const shortUrl = `${API}/short/${link.shortcode}`;
        return (
          <li key={link._id}>
            <a href={shortUrl} target="_blank">{shortUrl}</a>
            <small title={link.originalUrl}>{link.originalUrl}</small>
            <div className="row">
              <span>{link.count} clicks</span>
              <button type="button" onClick={() => copyLink(shortUrl)}>
                {copied === shortUrl ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default MyLinks;