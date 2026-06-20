/**
 * App.jsx — Emergency Medicine Finder
 * Layout: Search bar (top) → sidebar list (left) + map (right, fills rest of screen)
 *
 * SETUP:
 *  1. npm install @googlemaps/js-api-loader
 *  2. Replace YOUR_GOOGLE_MAPS_API_KEY below
 */

import { useEffect, useRef, useState, useCallback, useMemo } from "react";

const GOOGLE_MAPS_API_KEY = "AIzaSyAZOhPoN-xXT0JgwiZcaynORYtoPkSiWB4";
const DJANGO_ENDPOINT = "http://127.0.0.1:8000/api/search/";

const STATUS_META = {
  available:   { color: "#16a34a", bg: "#dcfce7", label: "Available" },
  alternate:   { color: "#d97706", bg: "#fef3c7", label: "Alternate" },
  unavailable: { color: "#dc2626", bg: "#fee2e2", label: "Unavailable" },
  pending:     { color: "#6b7280", bg: "#f3f4f6", label: "Checking…" },
};

function pinSVG(status = "pending") {
  const { color } = STATUS_META[status] || STATUS_META.pending;
  return {
    path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z",
    fillColor: color,
    fillOpacity: 1,
    strokeColor: "#fff",
    strokeWeight: 1.5,
    scale: 1.7,
    anchor: { x: 12, y: 22 },
  };
}

export default function App() {
  const mapDivRef      = useRef(null);
  const mapRef         = useRef(null);
  const googleRef      = useRef(null);
  const markersRef     = useRef([]);
  const infoWindowsRef = useRef([]);
  const userMarkerRef  = useRef(null);

  const [medicine, setMedicine]       = useState("");
  const [userCoords, setUserCoords]   = useState(null);
  const [pharmacies, setPharmacies]   = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [requestId, setRequestId]     = useState(null);
  const [loading, setLoading]         = useState(false);
  const [locating, setLocating]       = useState(true);
  const [error, setError]             = useState("");

  const wsRef = useRef(null);
  const directionsRendererRef = useRef(null);

  // ── Load Maps + get GPS ─────────────────────────────────────────────────
  useEffect(() => {
    const fallback = { lat: 12.9716, lng: 77.5946 }; // Bengaluru

    const initMap = (center) => {
      const google = window.google;
      googleRef.current = google;

      const map = new google.maps.Map(mapDivRef.current, {
        center,
        zoom: 14,
        mapTypeControl: false,
        fullscreenControl: false,
        streetViewControl: false,
        zoomControlOptions: {
          position: google.maps.ControlPosition.RIGHT_CENTER,
        },
        styles: mapStyles,
      });
      mapRef.current = map;
      setLocating(false);

      // Blue user dot
      userMarkerRef.current = new google.maps.Marker({
        position: center,
        map,
        title: "You are here",
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 9,
          fillColor: "#4285F4",
          fillOpacity: 1,
          strokeColor: "#fff",
          strokeWeight: 3,
        },
        zIndex: 999,
      });
      setUserCoords(center);
    };

    const onScriptLoad = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (p) => initMap({ lat: p.coords.latitude, lng: p.coords.longitude }),
          ()  => initMap(fallback)
        );
      } else {
        initMap(fallback);
      }
    };

    // If Maps already loaded (e.g. hot-reload), init immediately
    if (window.google && window.google.maps) {
      onScriptLoad();
      return;
    }

    // Inject <script> tag once
    const existing = document.getElementById("google-maps-script");
    if (!existing) {
      const script = document.createElement("script");
      script.id  = "google-maps-script";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = onScriptLoad;
      document.head.appendChild(script);
    } else {
      existing.addEventListener("load", onScriptLoad);
    }
  }, []);

  // ── Clear markers ───────────────────────────────────────────────────────
  const clearMarkers = () => {
    markersRef.current.forEach((m) => m.setMap(null));
    infoWindowsRef.current.forEach((w) => w.close());
    markersRef.current = [];
    infoWindowsRef.current = [];
  };

  const closeWs = () => {
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch (e) {
        // ignore
      }
      wsRef.current = null;
    }
  };

  const clearDirections = () => {
    if (directionsRendererRef.current) {
      try {
        directionsRendererRef.current.setMap(null);
      } catch (e) {
        // ignore
      }
      directionsRendererRef.current = null;
    }
  };

  // ── Drop markers ────────────────────────────────────────────────────────
  const dropMarkers = useCallback((list) => {
    if (!mapRef.current || !googleRef.current) return;
    const google = googleRef.current;
    const map    = mapRef.current;
    clearMarkers();

    const bounds = new google.maps.LatLngBounds();
    if (userCoords) bounds.extend(userCoords);

    list.forEach((p, i) => {
      const pos = p.lat && p.lng
        ? { lat: p.lat, lng: p.lng }
        : {
            lat: (userCoords?.lat || 12.9716) + (Math.random() - 0.5) * 0.018,
            lng: (userCoords?.lng || 77.5946) + (Math.random() - 0.5) * 0.018,
          };

      const marker = new google.maps.Marker({
        position: pos, map,
        title: p.name,
        icon: pinSVG(p.status || "pending"),
        animation: google.maps.Animation.DROP,
        label: {
          text: String(i + 1),
          color: "#fff",
          fontWeight: "bold",
          fontSize: "11px",
        },
      });

      const meta = STATUS_META[p.status || "pending"];
      const iw = new google.maps.InfoWindow({
        content: `
          <div style="font-family:'DM Sans',sans-serif;padding:2px;min-width:150px">
            <p style="font-weight:700;font-size:14px;margin:0 0 4px;color:#111">${p.name}</p>
            <p style="font-size:12px;color:#6b7280;margin:0 0 6px">${p.distance || ""}</p>
            <span style="
              font-size:11px;font-weight:700;padding:2px 10px;border-radius:999px;
              background:${meta.bg};color:${meta.color}
            ">${meta.label}</span>
          </div>`,
      });

      marker.addListener("click", () => {
        infoWindowsRef.current.forEach((w) => w.close());
        iw.open(map, marker);
        setSelectedIdx(i);
      });

      bounds.extend(pos);
      markersRef.current.push(marker);
      infoWindowsRef.current.push(iw);
    });

    if (!bounds.isEmpty()) map.fitBounds(bounds, 60);
  }, [userCoords]);

  // Decide which shops to show (journey requirement):
  // - If any shop responded with available/alternate, show only those, ordered by distance.
  // - Otherwise, show pending candidates (hide unavailable).
  const visiblePharmacies = useMemo(() => {
    const hasFinal = pharmacies.some(
      (p) => p.status === "available" || p.status === "alternate"
    );

    let list = pharmacies;
    if (hasFinal) {
      list = pharmacies.filter(
        (p) => p.status === "available" || p.status === "alternate"
      );
    } else {
      list = pharmacies.filter((p) => p.status !== "unavailable");
    }

    return [...list].sort((a, b) => (a.distance_km ?? 1e9) - (b.distance_km ?? 1e9));
  }, [pharmacies]);

  const selectedPharmacy =
    selectedIdx != null ? visiblePharmacies[selectedIdx] : null;

  // Render markers whenever the visible list changes.
  useEffect(() => {
    if (visiblePharmacies.length) {
      dropMarkers(visiblePharmacies);
    } else {
      clearMarkers();
    }
  }, [visiblePharmacies, dropMarkers]);

  // WebSocket: receive shopkeeper updates for this request_id.
  useEffect(() => {
    if (!requestId) return;

    closeWs();
    clearDirections();

    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${proto}//127.0.0.1:8000/ws/updates/${requestId}/`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (!msg?.shop_id || !msg?.status) return;

        setPharmacies((prev) =>
          prev.map((p) => (p.shop_id === msg.shop_id ? { ...p, status: msg.status } : p))
        );
        setSelectedIdx(null);
      } catch (e) {
        // ignore malformed events
      }
    };

    ws.onerror = () => {
      setError("WebSocket error (realtime updates may be offline).");
    };

    return () => {
      try {
        ws.close();
      } catch (e) {
        // ignore
      }
      if (wsRef.current === ws) wsRef.current = null;
    };
  }, [requestId]);

  // ── Search ──────────────────────────────────────────────────────────────
  const handleSearch = async () => {
    if (!medicine.trim()) { setError("Enter a medicine name."); return; }
    if (!userCoords)      { setError("Waiting for location…"); return; }
    setError("");
    setLoading(true);
    setPharmacies([]);
    setSelectedIdx(null);
    clearMarkers();
    closeWs();
    clearDirections();

    try {
      const res  = await fetch(DJANGO_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: medicine, lat: userCoords.lat, lng: userCoords.lng, radius_km: 20 }),
      });
      const data = await res.json();
      setRequestId(data.request_id || null);
      const list = data.pharmacy_list || [];
      setPharmacies(list);
      if (!list.length) setError("No pharmacies found nearby.");
    } catch {
      setError("Cannot reach server — is Django running?");
    } finally {
      setLoading(false);
    }
  };

  // Click list card → pan map + open info window
  const focusPharmacy = (i) => {
    setSelectedIdx(i);
    const marker = markersRef.current[i];
    const iw     = infoWindowsRef.current[i];
    if (marker && mapRef.current) {
      infoWindowsRef.current.forEach((w) => w.close());
      mapRef.current.panTo(marker.getPosition());
      mapRef.current.setZoom(16);
      iw?.open(mapRef.current, marker);
    }
  };

  const recenter = () => {
    if (mapRef.current && userCoords) {
      mapRef.current.panTo(userCoords);
      mapRef.current.setZoom(14);
    }
  };

  const handleGetDirections = (pharmacy) => {
    if (!userCoords) {
      setError("Waiting for your location…");
      return;
    }
    if (!mapRef.current || !googleRef.current) {
      setError("Map is not ready yet.");
      return;
    }
    const google = googleRef.current;
    const directionsService = new google.maps.DirectionsService();

    // Remove old route before drawing a new one.
    if (directionsRendererRef.current) {
      try {
        directionsRendererRef.current.setMap(null);
      } catch (e) {
        // ignore
      }
      directionsRendererRef.current = null;
    }

    const directionsRenderer = new google.maps.DirectionsRenderer({
      map: mapRef.current,
    });
    directionsRendererRef.current = directionsRenderer;

    directionsService.route(
      {
        origin: userCoords,
        destination: { lat: pharmacy.lat, lng: pharmacy.lng },
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          directionsRenderer.setDirections(result);
          mapRef.current.panTo({ lat: pharmacy.lat, lng: pharmacy.lng });
          mapRef.current.setZoom(16);
        } else {
          setError(`Could not draw route: ${status}`);
        }
      }
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; font-family: 'DM Sans', sans-serif; }
        .pharmacy-card:hover  { background: #f0f4ff !important; }
        .search-btn:hover     { background: #b91c1c !important; }
        .recenter-btn:hover   { background: #eff6ff !important; }
        @keyframes spin     { to { transform: rotate(360deg); } }
        @keyframes slideIn  { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer  { 0%,100% { opacity:.5 } 50% { opacity:1 } }
      `}</style>

      <div style={s.root}>

        {/* ══ TOP SEARCH BAR ══════════════════════════════════════════════ */}
        <div style={s.topBar}>
          <div style={s.brand}>
            <span style={{ fontSize: 22 }}>🏥</span>
            <span style={s.brandText}>MedFind</span>
          </div>

          <div style={s.inputWrap}>
            <svg style={{ flexShrink:0, marginRight:8 }} viewBox="0 0 24 24" fill="none"
              stroke="#9ca3af" strokeWidth="2.2" width="16" height="16">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              style={s.input}
              type="text"
              placeholder="Search medicine name…  e.g. Paracetamol 500mg"
              value={medicine}
              onChange={(e) => setMedicine(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            {medicine && (
              <button style={s.clearBtn}
                onClick={() => { setMedicine(""); setPharmacies([]); setRequestId(null); closeWs(); clearMarkers(); clearDirections(); setError(""); }}>
                ✕
              </button>
            )}
          </div>

          <button
            className="search-btn"
            style={{ ...s.searchBtn, opacity: loading ? 0.75 : 1 }}
            onClick={handleSearch}
            disabled={loading}
          >
            {loading
              ? <span style={{ display:"flex", alignItems:"center", gap:7 }}>
                  <span style={s.btnSpinner} /> Searching…
                </span>
              : "Find Medicine"}
          </button>
        </div>

        {/* Error strip */}
        {error && (
          <div style={s.errorStrip}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#b45309">
              <path d="M12 2L1 21h22L12 2zm0 3.5L20.5 19h-17L12 5.5zm-1 5v5h2v-5h-2zm0 6v2h2v-2h-2z"/>
            </svg>
            {error}
          </div>
        )}

        {/* ══ BODY ════════════════════════════════════════════════════════ */}
        <div style={s.body}>

          {/* ── LEFT SIDEBAR ──────────────────────────────────────────── */}
          <div style={s.sidebar}>
            <div style={s.sidebarHeader}>
              {visiblePharmacies.length > 0 ? (
                <>
                  <p style={s.sidebarTitle}>Nearby Pharmacies</p>
                  <p style={s.sidebarSub}>{visiblePharmacies.length} shown · ordered by distance</p>
                </>
              ) : (
                <>
                  <p style={s.sidebarTitle}>Find pharmacies</p>
                  <p style={s.sidebarSub}>Search above to see results</p>
                </>
              )}
            </div>

            {/* Locating */}
            {locating && (
              <div style={s.centered}>
                <div style={{ ...s.btnSpinner, width:28, height:28, borderWidth:3,
                  borderColor:"rgba(66,133,244,0.3)", borderTopColor:"#4285F4" }} />
                <p style={s.mutedText}>Detecting your location…</p>
              </div>
            )}

            {/* Empty */}
            {!locating && !loading && visiblePharmacies.length === 0 && (
              <div style={s.centered}>
                <span style={{ fontSize:40, marginBottom:10 }}>💊</span>
                <p style={s.mutedText}>
                  Type a medicine name<br/>and tap <strong>Find Medicine</strong>
                </p>
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div style={{ padding:"12px 14px", display:"flex", flexDirection:"column", gap:10 }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{ background:"#f3f4f6", borderRadius:10, padding:"12px 14px",
                    animation:"shimmer 1.4s ease infinite" }}>
                    <div style={{ height:13, background:"#e5e7eb", borderRadius:4, width:"65%", marginBottom:8 }} />
                    <div style={{ height:10, background:"#e5e7eb", borderRadius:4, width:"40%" }} />
                  </div>
                ))}
              </div>
            )}

            {/* Cards */}
            <div style={{ overflowY:"auto", flex:1 }}>
              {visiblePharmacies.map((p, i) => {
                const meta = STATUS_META[p.status || "pending"];
                const sel  = selectedIdx === i;
                return (
                  <div key={i} className="pharmacy-card"
                    onClick={() => focusPharmacy(i)}
                    style={{
                      ...s.card,
                      background: sel ? "#eff6ff" : "#fff",
                      borderLeft: sel ? "3px solid #3b82f6" : "3px solid transparent",
                      animation: `slideIn 0.2s ease ${i * 0.06}s both`,
                    }}
                  >
                    <div style={{
                      ...s.numBadge,
                      background: sel ? "#2563eb" : "#e5e7eb",
                      color: sel ? "#fff" : "#374151",
                    }}>
                      {i + 1}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={s.cardName}>{p.name}</p>
                      <p style={s.cardDist}>{p.distance || "Calculating…"}</p>
                    </div>
                    <span style={{ ...s.badge, background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Selected shop actions */}
            {selectedPharmacy && (
              <div style={s.detailPanel}>
                <p style={s.detailTitle}>{selectedPharmacy.name}</p>
                <p style={s.detailSub}>{selectedPharmacy.distance || ""}</p>

                <div style={s.detailActions}>
                  <button
                    style={s.detailBtn}
                    onClick={() => {
                      if (selectedPharmacy) {
                        clearDirections();
                        handleGetDirections(selectedPharmacy);
                      }
                    }}
                  >
                    Get Directions
                  </button>

                  <a
                    style={{ ...s.detailBtn, textDecoration: "none", display: "inline-flex", justifyContent: "center" }}
                    href={selectedPharmacy.phone ? `tel:${selectedPharmacy.phone}` : undefined}
                    onClick={(e) => {
                      if (!selectedPharmacy.phone) {
                        e.preventDefault();
                        setError("Phone not available for this shop.");
                      }
                    }}
                  >
                    Call
                  </a>

                  <a
                    style={{ ...s.detailBtn, textDecoration: "none", display: "inline-flex", justifyContent: "center", background: "#fff", border: "1px solid #e5e7eb", color: "#111827" }}
                    href={
                      userCoords
                        ? `https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${selectedPharmacy.lat},${selectedPharmacy.lng}&travelmode=driving`
                        : undefined
                    }
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      if (!userCoords) {
                        e.preventDefault();
                        setError("Waiting for your location…");
                      }
                    }}
                  >
                    Open in Maps
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* ── MAP ────────────────────────────────────────────────────── */}
          <div style={s.mapWrap}>
            <div ref={mapDivRef} style={{ width:"100%", height:"100%" }} />

            {/* Recenter FAB */}
            <button className="recenter-btn" style={s.recenterBtn}
              onClick={recenter} title="My location">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#4285F4">
                <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
              </svg>
            </button>
          </div>

        </div>
      </div>
    </>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const s = {
  root: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    fontFamily: "'DM Sans', sans-serif",
    background: "#f9fafb",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "0 20px",
    height: 64,
    background: "#fff",
    borderBottom: "1px solid #e5e7eb",
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
    flexShrink: 0,
    zIndex: 10,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    flexShrink: 0,
  },
  brandText: {
    fontWeight: 800,
    fontSize: 19,
    color: "#dc2626",
    letterSpacing: "-0.5px",
  },
  inputWrap: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    background: "#f3f4f6",
    borderRadius: 10,
    padding: "0 12px",
    height: 42,
    border: "1.5px solid #e5e7eb",
  },
  input: {
    flex: 1,
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 14,
    color: "#111827",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 500,
  },
  clearBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#9ca3af",
    fontSize: 12,
    padding: "0 2px",
    lineHeight: 1,
    flexShrink: 0,
  },
  searchBtn: {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "0 20px",
    height: 42,
    fontWeight: 700,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    flexShrink: 0,
    transition: "background 0.15s",
    whiteSpace: "nowrap",
  },
  btnSpinner: {
    display: "inline-block",
    width: 14,
    height: 14,
    border: "2px solid rgba(255,255,255,0.35)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  errorStrip: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    padding: "7px 20px",
    background: "#fffbeb",
    borderBottom: "1px solid #fde68a",
    fontSize: 13,
    color: "#92400e",
    fontWeight: 500,
    flexShrink: 0,
  },
  body: {
    display: "flex",
    flex: 1,
    overflow: "hidden",
  },
  sidebar: {
    width: 300,
    flexShrink: 0,
    background: "#fff",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  sidebarHeader: {
    padding: "14px 16px 10px",
    borderBottom: "1px solid #f3f4f6",
    flexShrink: 0,
  },
  sidebarTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: "#111827",
  },
  sidebarSub: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 2,
  },
  centered: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 6,
    textAlign: "center",
  },
  mutedText: {
    fontSize: 13,
    color: "#9ca3af",
    lineHeight: 1.65,
  },
  card: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "11px 14px",
    cursor: "pointer",
    borderBottom: "1px solid #f3f4f6",
    transition: "background 0.12s",
  },
  numBadge: {
    width: 24,
    height: 24,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 11,
    fontWeight: 700,
    flexShrink: 0,
    transition: "all 0.15s",
  },
  cardName: {
    fontSize: 13,
    fontWeight: 600,
    color: "#111827",
    textTransform: "capitalize",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  cardDist: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 2,
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: 999,
    flexShrink: 0,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  mapWrap: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  recenterBtn: {
    position: "absolute",
    right: 12,
    bottom: 96,
    width: 40,
    height: 40,
    background: "#fff",
    border: "none",
    borderRadius: "50%",
    boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.15s",
  },
  detailPanel: {
    padding: "12px 14px",
    borderTop: "1px solid #f3f4f6",
    background: "#fff",
    flexShrink: 0,
  },
  detailTitle: {
    fontSize: 13,
    fontWeight: 800,
    color: "#111827",
    marginBottom: 4,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  detailSub: {
    fontSize: 11,
    color: "#9ca3af",
    marginBottom: 12,
  },
  detailActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  detailBtn: {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "10px 12px",
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flex: "1 1 110px",
    minWidth: 110,
  },
};

// ─── MAP STYLE ───────────────────────────────────────────────────────────────
const mapStyles = [
  { featureType:"poi", elementType:"labels", stylers:[{ visibility:"off" }] },
  { featureType:"poi.medical", stylers:[{ visibility:"on" }] },
  { featureType:"transit", stylers:[{ visibility:"simplified" }] },
  { featureType:"road", elementType:"labels.icon", stylers:[{ visibility:"off" }] },
  { featureType:"water", stylers:[{ color:"#c9d8e8" }] },
  { featureType:"landscape", stylers:[{ color:"#f5f5f0" }] },
];
