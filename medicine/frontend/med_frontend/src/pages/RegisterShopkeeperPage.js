import { useState } from "react";
import { Link } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

export default function RegisterShopkeeperPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [shopName, setShopName] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const getBrowserLocation = async () => {
    setMsg("");
    if (!navigator.geolocation) {
      setMsg("Geolocation is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLat(String(p.coords.latitude));
        setLng(String(p.coords.longitude));
      },
      () => setMsg("Location permission denied (enter lat/lng manually).")
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/register/shopkeeper`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          phone,
          shop_name: shopName,
          shop_address: shopAddress,
          lat: Number(lat),
          lng: Number(lng),
        }),
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text || "Registration failed");
      setMsg("Shopkeeper registered successfully. Shop + phone + lat/lng saved in DB.");
      setUsername("");
      setPassword("");
      setPhone("");
      setShopName("");
      setShopAddress("");
      setLat("");
      setLng("");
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
          <h2 style={s.title}>Shopkeeper Registration</h2>
          <Link to="/" style={s.link}>← Back to Home</Link>
        </div>

        <form onSubmit={submit} style={s.form}>
          <label style={s.label}>Username</label>
          <input style={s.input} value={username} onChange={(e) => setUsername(e.target.value)} required />

          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <label style={s.label}>Phone (required)</label>
          <input style={s.input} value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="e.g. 9000000000" />

          <label style={s.label}>Shop name</label>
          <input style={s.input} value={shopName} onChange={(e) => setShopName(e.target.value)} required />

          <label style={s.label}>Shop address (optional)</label>
          <input style={s.input} value={shopAddress} onChange={(e) => setShopAddress(e.target.value)} />

          <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
            <button type="button" style={s.secondaryBtn} onClick={getBrowserLocation}>
              Use my current location
            </button>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 160px" }}>
              <label style={s.label}>Latitude</label>
              <input style={s.input} value={lat} onChange={(e) => setLat(e.target.value)} required />
            </div>
            <div style={{ flex: "1 1 160px" }}>
              <label style={s.label}>Longitude</label>
              <input style={s.input} value={lng} onChange={(e) => setLng(e.target.value)} required />
            </div>
          </div>

          <button style={s.btn} disabled={loading}>
            {loading ? "Registering..." : "Register Shopkeeper"}
          </button>
        </form>

        {msg && <div style={s.msg}>{msg}</div>}
      </div>
    </div>
  );
}

const s = {
  wrap: { minHeight: "100vh", background: "#f9fafb", padding: 24, display: "flex", alignItems: "center", justifyContent: "center" },
  card: { width: "100%", maxWidth: 600, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 },
  top: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 12 },
  title: { margin: 0, fontSize: 18, fontWeight: 800, color: "#111827" },
  link: { color: "#2563eb", textDecoration: "none", fontWeight: 700, fontSize: 13 },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 12, fontWeight: 800, color: "#374151", marginTop: 8 },
  input: { height: 40, borderRadius: 10, border: "1px solid #e5e7eb", padding: "0 12px", fontSize: 13, outline: "none", width: "100%" },
  btn: { marginTop: 14, height: 42, borderRadius: 10, border: "none", background: "#dc2626", color: "#fff", fontWeight: 800, cursor: "pointer" },
  secondaryBtn: { height: 40, borderRadius: 10, border: "1px solid #e5e7eb", background: "#fff", color: "#111827", fontWeight: 800, cursor: "pointer", padding: "0 12px" },
  msg: { marginTop: 12, padding: 10, background: "#f3f4f6", borderRadius: 10, fontSize: 13, color: "#111827" },
};

