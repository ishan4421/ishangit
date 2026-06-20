import { useState } from "react";
import { Link } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

export default function RegisterUserPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/register/user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, phone }),
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text || "Registration failed");
      setMsg("User registered successfully. You can go back to Home.");
      setUsername("");
      setPassword("");
      setPhone("");
    } catch (err) {
      setMsg(err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.top}>
          <h2 style={s.title}>User Registration</h2>
          <Link to="/" style={s.link}>← Back to Home</Link>
        </div>

        <form onSubmit={submit} style={s.form}>
          <label style={s.label}>Username</label>
          <input style={s.input} value={username} onChange={(e) => setUsername(e.target.value)} required />

          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <label style={s.label}>Phone (optional)</label>
          <input style={s.input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 9000000000" />

          <button style={s.btn} disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        {msg && <div style={s.msg}>{msg}</div>}
      </div>
    </div>
  );
}

const s = {
  wrap: { minHeight: "100vh", background: "#f9fafb", padding: 24, display: "flex", alignItems: "center", justifyContent: "center" },
  card: { width: "100%", maxWidth: 520, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 },
  top: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 12 },
  title: { margin: 0, fontSize: 18, fontWeight: 800, color: "#111827" },
  link: { color: "#2563eb", textDecoration: "none", fontWeight: 700, fontSize: 13 },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 12, fontWeight: 800, color: "#374151", marginTop: 8 },
  input: { height: 40, borderRadius: 10, border: "1px solid #e5e7eb", padding: "0 12px", fontSize: 13, outline: "none" },
  btn: { marginTop: 14, height: 42, borderRadius: 10, border: "none", background: "#dc2626", color: "#fff", fontWeight: 800, cursor: "pointer" },
  msg: { marginTop: 12, padding: 10, background: "#f3f4f6", borderRadius: 10, fontSize: 13, color: "#111827" },
};

